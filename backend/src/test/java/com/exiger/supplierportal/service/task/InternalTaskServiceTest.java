package com.exiger.supplierportal.service.task;

import com.exiger.supplierportal.dto.task.internal.Response.InternalGetTaskResponse;
import com.exiger.supplierportal.dto.task.internal.request.InternalGetTaskQueryParams;
import com.exiger.supplierportal.enums.QuestionnaireStatus;
import com.exiger.supplierportal.enums.TaskPriority;
import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.model.Questionnaire;
import com.exiger.supplierportal.model.Task;
import com.exiger.supplierportal.model.TaskLabel;
import com.exiger.supplierportal.repository.QuestionnaireRepository;
import com.exiger.supplierportal.repository.TaskRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class InternalTaskServiceTest {

    @Mock
    private QuestionnaireRepository questionnaireRepository;

    @Mock
    private TaskRepository taskRepository;

    @InjectMocks
    private InternalTaskService internalTaskService;

    @Test
    void getTasks_shouldMapAndPaginateResults() {
        InternalGetTaskQueryParams params = new InternalGetTaskQueryParams();
        params.setSupplierId("supplier-1");
        params.setStatus("todo");
        params.setSearch("onboarding");
        params.setPage(0);
        params.setSize(1);
        params.setGroupId("2");
        params.setOwner(InternalGetTaskQueryParams.Owner.mine);

        Questionnaire first = questionnaire(1L, 101L, "Pacnet", "Complete onboarding questionnaire", QuestionnaireStatus.SENT, Instant.now().plusSeconds(86400));
        Questionnaire second = questionnaire(2L, 102L, "Other Co", "Second task", QuestionnaireStatus.SENT, Instant.now().plusSeconds(172800));
        Task firstTask = new Task();
        firstTask.setQuestionnaireId(1L);
        firstTask.setGroupId(2L);

        when(questionnaireRepository.findForInternalTasks(false, "supplier-1", QuestionnaireStatus.SENT, "onboarding"))
                .thenReturn(java.util.List.of(first, second));
        when(taskRepository.findByQuestionnaireIdIn(List.of(1L, 2L)))
                .thenReturn(java.util.List.of(firstTask));

        InternalGetTaskResponse response = internalTaskService.getTasks(params);

        verify(questionnaireRepository).findForInternalTasks(
                eq(false),
                eq("supplier-1"),
                eq(QuestionnaireStatus.SENT),
                eq("onboarding")
        );

        assertThat(response.getCount()).isEqualTo(1L);
        assertThat(response.getItems()).hasSize(1);
        assertThat(response.getItems().get(0).getId()).isEqualTo(101L);
        assertThat(response.getItems().get(0).getCompanyId()).isEqualTo("Pacnet");
        assertThat(response.getItems().get(0).getGroupId()).isEqualTo("2");
        assertThat(response.getItems().get(0).getOwner()).isEqualTo("mine");
        assertThat(response.getItems().get(0).getDueLabel()).matches("\\d{1,2}/\\d{1,2}/\\d{4}");
        assertThat(response.getItems().get(0).getQuestionnaireId()).isEqualTo(1L);
    }

    @Test
    void getTasks_shouldFilterByOverdueDueBucketAndDefaultOwner() {
        InternalGetTaskQueryParams params = new InternalGetTaskQueryParams();
        params.setDueBucket(InternalGetTaskQueryParams.DueBucket.OVERDUE);

        Instant overdue = LocalDate.now().minusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant();
        Instant future = LocalDate.now().plusDays(2).atStartOfDay(ZoneId.systemDefault()).toInstant();

        Questionnaire overdueTask = questionnaire(10L, 110L, "Pacnet", "Overdue task", QuestionnaireStatus.IN_PROGRESS, overdue);
        Questionnaire futureTask = questionnaire(11L, 111L, "Pacnet", "Future task", QuestionnaireStatus.IN_PROGRESS, future);
        Questionnaire noDueTask = questionnaire(12L, 112L, "Pacnet", "No due task", QuestionnaireStatus.IN_PROGRESS, null);

        when(questionnaireRepository.findForInternalTasks(false, null, null, null))
                .thenReturn(java.util.List.of(overdueTask, futureTask, noDueTask));
        when(taskRepository.findByQuestionnaireIdIn(List.of(10L)))
                .thenReturn(java.util.List.of());

        InternalGetTaskResponse response = internalTaskService.getTasks(params);

        assertThat(response.getCount()).isEqualTo(1L);
        assertThat(response.getItems()).hasSize(1);
        assertThat(response.getItems().get(0).getTitle()).isEqualTo("Overdue task");
        assertThat(response.getItems().get(0).getOwner()).isEqualTo("all");
    }

    @Test
    void getTasks_shouldNotThrowWhenClientSupplierMissing() {
        InternalGetTaskQueryParams params = new InternalGetTaskQueryParams();

        Questionnaire questionnaire = new Questionnaire();
        questionnaire.setId(20L);
        questionnaire.setTaskId(120L);
        questionnaire.setTitle("Missing relation task");
        questionnaire.setStatus(QuestionnaireStatus.SENT);

        when(questionnaireRepository.findForInternalTasks(false, null, null, null))
                .thenReturn(java.util.List.of(questionnaire));
        when(taskRepository.findByQuestionnaireIdIn(List.of(20L)))
                .thenReturn(java.util.List.of());

        InternalGetTaskResponse response = internalTaskService.getTasks(params);

        assertThat(response.getCount()).isEqualTo(1L);
        assertThat(response.getItems()).hasSize(1);
        assertThat(response.getItems().get(0).getCompanyId()).isNull();
    }

        @Test
        void getTaskById_shouldReturnMappedTaskItemWhenFound() {
        Questionnaire questionnaire = questionnaire(
            30L,
            130L,
            "Acme",
            "Single task",
            QuestionnaireStatus.IN_PROGRESS,
            Instant.now().plusSeconds(86400)
        );

        when(questionnaireRepository.findForInternalTaskById(130L, false))
            .thenReturn(java.util.List.of(questionnaire));
        when(taskRepository.findByQuestionnaireId(30L)).thenReturn(Optional.empty());

        Optional<com.exiger.supplierportal.dto.task.internal.Response.InternalTaskItemResponse> result =
            internalTaskService.getTaskById(130L, false);

        assertThat(result).isPresent();
        assertThat(result.get().getId()).isEqualTo(130L);
        assertThat(result.get().getQuestionnaireId()).isEqualTo(30L);
        assertThat(result.get().getTitle()).isEqualTo("Single task");
        }

    @Test
    void getTasks_shouldOverlayTaskMetadataAndBlockedStatus() {
        InternalGetTaskQueryParams params = new InternalGetTaskQueryParams();

        Questionnaire questionnaire = questionnaire(40L, 140L, "Pacnet", "Review task", QuestionnaireStatus.IN_PROGRESS, Instant.now().plusSeconds(86400));
        Task task = new Task();
        task.setQuestionnaireId(40L);
        task.setPriority(TaskPriority.HIGH);
        task.setGroupId(7L);
        task.setBlocked("reviewer@example.com");
        task.getLabels().add(new TaskLabel("Escalated"));

        when(questionnaireRepository.findForInternalTasks(false, null, null, null))
                .thenReturn(java.util.List.of(questionnaire));
        when(taskRepository.findByQuestionnaireIdIn(List.of(40L)))
                .thenReturn(java.util.List.of(task));

        InternalGetTaskResponse response = internalTaskService.getTasks(params);

        assertThat(response.getItems()).hasSize(1);
        assertThat(response.getItems().get(0).getPriority()).isEqualTo("high");
        assertThat(response.getItems().get(0).getGroupId()).isEqualTo("7");
        assertThat(response.getItems().get(0).getLabels()).containsExactly("Escalated");
        assertThat(response.getItems().get(0).getStatus()).isEqualTo("blocked");
    }

    private Questionnaire questionnaire(
            Long questionnaireId,
            Long taskId,
            String supplierName,
            String title,
            QuestionnaireStatus status,
            Instant dueAt
    ) {
        ClientSupplier clientSupplier = new ClientSupplier();
        clientSupplier.setSupplierName(supplierName);

        Questionnaire questionnaire = new Questionnaire();
        questionnaire.setId(questionnaireId);
        questionnaire.setTaskId(taskId);
        questionnaire.setClientSupplier(clientSupplier);
        questionnaire.setTitle(title);
        questionnaire.setDescription("Test detail");
        questionnaire.setStatus(status);
        questionnaire.setDueAt(dueAt);
        questionnaire.setSubmittedAt(null);
        return questionnaire;
    }
}
