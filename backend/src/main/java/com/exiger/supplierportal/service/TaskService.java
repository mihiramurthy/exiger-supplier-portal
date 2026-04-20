package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.task.request.UpdateTaskRequest;
import com.exiger.supplierportal.dto.task.response.TaskResponse;
import com.exiger.supplierportal.enums.TaskEventType;
import com.exiger.supplierportal.enums.TaskPriority;
import com.exiger.supplierportal.exception.TaskNotFoundException;
import com.exiger.supplierportal.model.Questionnaire;
import com.exiger.supplierportal.model.Task;
import com.exiger.supplierportal.model.TaskEvent;
import com.exiger.supplierportal.model.TaskLabel;
import com.exiger.supplierportal.repository.QuestionnaireRepository;
import com.exiger.supplierportal.repository.TaskEventRepository;
import com.exiger.supplierportal.repository.TaskLabelRepository;
import com.exiger.supplierportal.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
@RequiredArgsConstructor
public class TaskService {

    private final QuestionnaireRepository questionnaireRepository;
    private final TaskRepository taskRepository;
    private final TaskLabelRepository taskLabelRepository;
    private final TaskEventRepository taskEventRepository;

    public TaskResponse updateTask(Long taskId, UpdateTaskRequest request, String performedBy) {
        Task task = taskRepository.findById(taskId)
            .orElseThrow(() -> new TaskNotFoundException(taskId));

        return updateExistingTask(task, request, performedBy);
    }

    public TaskResponse updateQuestionnaireTask(Long questionnaireLookupId, UpdateTaskRequest request, String performedBy) {
        Questionnaire questionnaire = questionnaireRepository.findForInternalTaskById(questionnaireLookupId, true).stream()
            .findFirst()
            .orElseThrow(() -> new TaskNotFoundException(questionnaireLookupId));

        Task task = taskRepository.findByQuestionnaireId(questionnaire.getId())
            .orElseGet(() -> createQuestionnaireTask(questionnaire, performedBy));

        return updateExistingTask(task, request, performedBy);
    }

    private TaskResponse updateExistingTask(Task task, UpdateTaskRequest request, String performedBy) {
        List<TaskEvent> events = new ArrayList<>();

        if (request.getPriority() != null) {
            String oldValue = task.getPriority() != null ? task.getPriority().name() : null;
            task.setPriority(request.getPriority());
            events.add(new TaskEvent(task, TaskEventType.PRIORITY_CHANGED, "priority",
                oldValue, request.getPriority().name(), performedBy));
        }

        if (request.getGroupId() != null) {
            String oldValue = task.getGroupId() != null ? String.valueOf(task.getGroupId()) : null;
            task.setGroupId(request.getGroupId());
            events.add(new TaskEvent(task, TaskEventType.GROUP_CHANGED, "groupId",
                oldValue, String.valueOf(request.getGroupId()), performedBy));
        }

        if (request.getBlocked() != null) {
            String oldValue = task.getBlocked();
            String newValue = request.getBlocked() ? performedBy : "";
            task.setBlocked(newValue);
            events.add(new TaskEvent(task, TaskEventType.BLOCKED_CHANGED, "blocked",
                oldValue, newValue, performedBy));
        }

        if (request.getLabels() != null) {
            String oldValue = task.getLabels().stream()
                .map(TaskLabel::getName)
                .sorted()
                .collect(Collectors.joining(", "));

            Set<TaskLabel> resolvedLabels = new HashSet<>();
            for (String labelName : request.getLabels()) {
                TaskLabel label = taskLabelRepository.findByName(labelName)
                    .orElseGet(() -> taskLabelRepository.save(new TaskLabel(labelName)));
                resolvedLabels.add(label);
            }

            task.getLabels().clear();
            task.getLabels().addAll(resolvedLabels);

            String newValue = resolvedLabels.stream()
                .map(TaskLabel::getName)
                .sorted()
                .collect(Collectors.joining(", "));

            events.add(new TaskEvent(task, TaskEventType.LABELS_CHANGED, "labels",
                oldValue, newValue, performedBy));
        }

        task.setUpdatedBy(performedBy);
        Task saved = taskRepository.save(task);
        taskEventRepository.saveAll(events);

        return convertToResponse(saved);
    }

    private Task createQuestionnaireTask(Questionnaire questionnaire, String performedBy) {
        Task task = new Task();
        task.setClientSupplier(questionnaire.getClientSupplier());
        task.setTitle(questionnaire.getTitle());
        task.setDescription(questionnaire.getDescription());
        task.setPriority(TaskPriority.MEDIUM);
        task.setDueAt(questionnaire.getDueAt());
        task.setCompletedAt(questionnaire.getSubmittedAt());
        task.setQuestionnaireId(questionnaire.getId());
        task.setCreatedBy(performedBy);
        task.setUpdatedBy(performedBy);
        return taskRepository.save(task);
    }

    private TaskResponse convertToResponse(Task task) {
        TaskResponse response = new TaskResponse();
        response.setId(task.getId());
        response.setClientSupplierId(task.getClientSupplier().getId());
        response.setTitle(task.getTitle());
        response.setDescription(task.getDescription());
        response.setPriority(task.getPriority());
        response.setBlocked(task.getBlocked());
        response.setDueAt(task.getDueAt());
        response.setCompletedAt(task.getCompletedAt());
        response.setGroupId(task.getGroupId());
        response.setQuestionnaireId(task.getQuestionnaireId());
        response.setLabels(task.getLabels().stream()
            .map(TaskLabel::getName)
            .sorted()
            .toList());
        response.setCreatedBy(task.getCreatedBy());
        response.setUpdatedBy(task.getUpdatedBy());
        response.setCreatedAt(task.getCreatedAt());
        response.setUpdatedAt(task.getUpdatedAt());
        return response;
    }
}
