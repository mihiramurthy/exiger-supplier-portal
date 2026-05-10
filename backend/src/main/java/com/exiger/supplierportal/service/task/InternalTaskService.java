package com.exiger.supplierportal.service.task;

import com.exiger.supplierportal.dto.task.internal.Response.InternalGetTaskResponse;
import com.exiger.supplierportal.dto.task.internal.Response.InternalTaskItemResponse;
import com.exiger.supplierportal.dto.task.internal.request.InternalGetTaskQueryParams;
import com.exiger.supplierportal.enums.QuestionnaireStatus;
import com.exiger.supplierportal.model.Questionnaire;
import com.exiger.supplierportal.model.Task;
import com.exiger.supplierportal.repository.QuestionnaireRepository;
import com.exiger.supplierportal.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Collection;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class InternalTaskService {

    private static final DateTimeFormatter DUE_LABEL_FORMATTER = DateTimeFormatter.ofPattern("M/d/yyyy");

    private final QuestionnaireRepository questionnaireRepository;
    private final TaskRepository taskRepository;

    public InternalGetTaskResponse getTasks(InternalGetTaskQueryParams queryParams) {
        boolean includeArchived = Boolean.TRUE.equals(queryParams.getIncludeArchived());
        QuestionnaireStatus questionnaireStatus = parseQuestionnaireStatus(queryParams.getStatus());

        List<Questionnaire> baseResults = questionnaireRepository.findForInternalTasks(
                includeArchived,
                normalize(queryParams.getSupplierId()),
                questionnaireStatus,
                normalize(queryParams.getSearch())
        );

        List<Questionnaire> dueFiltered = baseResults.stream()
                .filter(questionnaire -> matchesDueBucket(questionnaire, queryParams.getDueBucket()))
                .toList();

        Map<Long, Task> taskByQuestionnaireId = loadTasksByQuestionnaireId(dueFiltered);
        List<Questionnaire> metadataFiltered = dueFiltered.stream()
                .filter(questionnaire -> matchesTaskMetadata(questionnaire, taskByQuestionnaireId.get(questionnaire.getId()), queryParams))
                .toList();

        int page = queryParams.getPage() == null ? 0 : Math.max(queryParams.getPage(), 0);
        int size = queryParams.getSize() == null ? 20 : Math.max(queryParams.getSize(), 1);
        int from = Math.min(page * size, metadataFiltered.size());
        int to = Math.min(from + size, metadataFiltered.size());

        List<InternalTaskItemResponse> items = metadataFiltered.subList(from, to).stream()
                .map(questionnaire -> toTaskItem(questionnaire, taskByQuestionnaireId.get(questionnaire.getId()), queryParams))
                .toList();

        InternalGetTaskResponse response = new InternalGetTaskResponse();
        response.setItems(items);
        response.setCount((long) metadataFiltered.size());
        return response;
    }

    public Optional<InternalTaskItemResponse> getTaskById(Long taskId, Boolean includeArchived) {
        boolean archivedAllowed = Boolean.TRUE.equals(includeArchived);

        return questionnaireRepository.findForInternalTaskById(taskId, archivedAllowed).stream()
                .findFirst()
                .map(questionnaire -> toTaskItem(
                        questionnaire,
                        taskRepository.findByQuestionnaireId(questionnaire.getId()).orElse(null),
                        new InternalGetTaskQueryParams()));
    }

    private InternalTaskItemResponse toTaskItem(Questionnaire questionnaire, Task task, InternalGetTaskQueryParams queryParams) {
        InternalTaskItemResponse item = new InternalTaskItemResponse();

        item.setId(questionnaire.getTaskId() != null ? questionnaire.getTaskId() : questionnaire.getId());
        item.setCompanyId(resolveCompanyId(questionnaire));
        item.setTitle(questionnaire.getTitle());
        item.setDetail(questionnaire.getDescription());
        item.setPriority(task != null && task.getPriority() != null ? task.getPriority().name().toLowerCase(Locale.ROOT) : null);
        item.setLabels(task != null
                ? task.getLabels().stream().map(label -> label.getName()).sorted().toList()
                : Collections.emptyList());
        item.setGroupId(task != null && task.getGroupId() != null ? String.valueOf(task.getGroupId()) : null);
        item.setGroup(null);
        item.setAssigneeName(null);
        item.setAssigneeInitials(null);
        item.setDueLabel(formatDueLabel(questionnaire.getDueAt()));
        item.setStatus(task != null && task.getBlocked() != null && !task.getBlocked().isBlank()
                ? "blocked"
                : toTaskStatus(questionnaire.getStatus()));
        item.setOwner(queryParams.getOwner() == null ? InternalGetTaskQueryParams.Owner.all.name() : queryParams.getOwner().name());
        item.setCompletedAt(questionnaire.getSubmittedAt());
        item.setQuestionnaireId(questionnaire.getId());

        return item;
    }

    private String resolveCompanyId(Questionnaire questionnaire) {
        if (questionnaire.getClientSupplier() == null) {
            return null;
        }

        String supplierName = questionnaire.getClientSupplier().getSupplierName();
        if (supplierName != null && !supplierName.isBlank()) {
            return supplierName;
        }

        return questionnaire.getClientSupplier().getSupplierId();
    }

    private Map<Long, Task> loadTasksByQuestionnaireId(Collection<Questionnaire> questionnaires) {
        List<Long> questionnaireIds = questionnaires.stream()
                .map(Questionnaire::getId)
                .toList();
        if (questionnaireIds.isEmpty()) {
            return Collections.emptyMap();
        }

        Map<Long, Task> taskByQuestionnaireId = new HashMap<>();
        for (Task task : taskRepository.findByQuestionnaireIdIn(questionnaireIds)) {
            taskByQuestionnaireId.put(task.getQuestionnaireId(), task);
        }
        return taskByQuestionnaireId;
    }

    private boolean matchesTaskMetadata(Questionnaire questionnaire, Task task, InternalGetTaskQueryParams queryParams) {
        String normalizedGroupId = normalize(queryParams.getGroupId());
        if (normalizedGroupId != null) {
            String taskGroupId = task != null && task.getGroupId() != null ? String.valueOf(task.getGroupId()) : null;
            if (!normalizedGroupId.equals(taskGroupId)) {
                return false;
            }
        }

        String normalizedPriority = normalize(queryParams.getPriority());
        if (normalizedPriority != null) {
            String taskPriority = task != null && task.getPriority() != null
                    ? task.getPriority().name().toLowerCase(Locale.ROOT)
                    : null;
            if (taskPriority == null || !taskPriority.equals(normalizedPriority.toLowerCase(Locale.ROOT))) {
                return false;
            }
        }

        String normalizedLabel = normalize(queryParams.getLabel());
        if (normalizedLabel != null) {
            boolean hasLabel = task != null && task.getLabels().stream()
                    .map(label -> label.getName().trim())
                    .anyMatch(label -> label.equalsIgnoreCase(normalizedLabel));
            if (!hasLabel) {
                return false;
            }
        }

        String normalizedStatus = normalize(queryParams.getStatus());
        if (task != null && task.getBlocked() != null && !task.getBlocked().isBlank()) {
            return normalizedStatus == null || normalizedStatus.equalsIgnoreCase("blocked");
        }

        return true;
    }

    private boolean matchesDueBucket(Questionnaire questionnaire, InternalGetTaskQueryParams.DueBucket dueBucket) {
        if (dueBucket == null) {
            return true;
        }
        if (questionnaire.getDueAt() == null) {
            return false;
        }

        LocalDate dueDate = questionnaire.getDueAt().atZone(ZoneId.systemDefault()).toLocalDate();
        LocalDate today = LocalDate.now();

        return switch (dueBucket) {
            case OVERDUE -> dueDate.isBefore(today);
            case TODAY -> dueDate.isEqual(today);
            case NEXT_7_DAYS -> dueDate.isAfter(today) && !dueDate.isAfter(today.plusDays(7));
            case LATER -> dueDate.isAfter(today.plusDays(7));
        };
    }

    private QuestionnaireStatus parseQuestionnaireStatus(String status) {
        String normalized = normalize(status);
        if (normalized == null) {
            return null;
        }

        return switch (normalized.toLowerCase(Locale.ROOT)) {
            case "todo", "sent" -> QuestionnaireStatus.SENT;
            case "in_progress", "in-progress", "inprogress" -> QuestionnaireStatus.IN_PROGRESS;
            case "submitted", "done" -> QuestionnaireStatus.SUBMITTED;
            case "closed" -> QuestionnaireStatus.CLOSED;
            default -> null;
        };
    }

    private String toTaskStatus(QuestionnaireStatus status) {
        if (status == null) {
            return "todo";
        }

        return switch (status) {
            case SENT -> "todo";
            case IN_PROGRESS -> "in_progress";
            case SUBMITTED -> "done";
            case CLOSED -> "done";
        };
    }

    private String formatDueLabel(Instant dueAt) {
        if (dueAt == null) {
            return null;
        }
        return dueAt.atZone(ZoneId.systemDefault()).toLocalDate().format(DUE_LABEL_FORMATTER);
    }

    private String normalize(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
