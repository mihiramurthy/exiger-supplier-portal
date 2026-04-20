package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.task.request.UpdateTaskRequest;
import com.exiger.supplierportal.dto.task.response.TaskResponse;
import com.exiger.supplierportal.enums.QuestionnaireStatus;
import com.exiger.supplierportal.enums.SupplierStatus;
import com.exiger.supplierportal.enums.TaskEventType;
import com.exiger.supplierportal.enums.TaskPriority;
import com.exiger.supplierportal.exception.TaskNotFoundException;
import com.exiger.supplierportal.model.*;
import com.exiger.supplierportal.repository.TaskEventRepository;
import com.exiger.supplierportal.repository.TaskLabelRepository;
import com.exiger.supplierportal.repository.TaskRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class TaskServiceTest {

    @Autowired
    private TaskService taskService;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private TaskLabelRepository taskLabelRepository;

    @Autowired
    private TaskEventRepository taskEventRepository;

    @Autowired
    private EntityManager entityManager;

    private Task testTask;
    private ClientSupplier testClientSupplier;
    private Questionnaire questionnaire;

    @BeforeEach
    void setUp() {
        Client client = new Client();
        client.setClientId("TEST-CLIENT");
        client.setClientName("Test Client");
        entityManager.persist(client);

        testClientSupplier = new ClientSupplier();
        testClientSupplier.setClient(client);
        testClientSupplier.setSupplierId("TEST-SUPPLIER");
        testClientSupplier.setSupplierName("Test Supplier");
        testClientSupplier.setStatus(SupplierStatus.INVITED);
        entityManager.persist(testClientSupplier);

        questionnaire = new Questionnaire();
        questionnaire.setClientSupplier(testClientSupplier);
        questionnaire.setTitle("Questionnaire task");
        questionnaire.setDescription("Questionnaire description");
        questionnaire.setStatus(QuestionnaireStatus.SENT);
        questionnaire.setCreatedBy("setup@test.com");
        questionnaire.setUpdatedBy("setup@test.com");
        entityManager.persist(questionnaire);

        testTask = new Task();
        testTask.setClientSupplier(testClientSupplier);
        testTask.setTitle("Test Task");
        testTask.setDescription("Test description");
        testTask.setPriority(TaskPriority.MEDIUM);
        testTask.setCreatedBy("setup@test.com");
        entityManager.persist(testTask);
        entityManager.flush();
    }

    @Test
    void updateTask_ShouldUpdatePriority() {
        UpdateTaskRequest request = new UpdateTaskRequest();
        request.setPriority(TaskPriority.CRITICAL);

        TaskResponse response = taskService.updateTask(testTask.getId(), request, "user@test.com");

        assertThat(response.getPriority()).isEqualTo(TaskPriority.CRITICAL);
        assertThat(response.getUpdatedBy()).isEqualTo("user@test.com");

        List<TaskEvent> events = taskEventRepository.findAll();
        assertThat(events).hasSize(1);
        assertThat(events.get(0).getEventType()).isEqualTo(TaskEventType.PRIORITY_CHANGED);
        assertThat(events.get(0).getOldValue()).isEqualTo("MEDIUM");
        assertThat(events.get(0).getNewValue()).isEqualTo("CRITICAL");
    }

    @Test
    void updateTask_ShouldUpdateGroupId() {
        UpdateTaskRequest request = new UpdateTaskRequest();
        request.setGroupId(5L);

        TaskResponse response = taskService.updateTask(testTask.getId(), request, "user@test.com");

        assertThat(response.getGroupId()).isEqualTo(5L);

        List<TaskEvent> events = taskEventRepository.findAll();
        assertThat(events).hasSize(1);
        assertThat(events.get(0).getEventType()).isEqualTo(TaskEventType.GROUP_CHANGED);
        assertThat(events.get(0).getOldValue()).isNull();
        assertThat(events.get(0).getNewValue()).isEqualTo("5");
    }

    @Test
    void updateTask_ShouldUpdateBlocked() {
        UpdateTaskRequest request = new UpdateTaskRequest();
        request.setBlocked(true);

        TaskResponse response = taskService.updateTask(testTask.getId(), request, "user@test.com");

        assertThat(response.getBlocked()).isNotEqualTo("");

        List<TaskEvent> events = taskEventRepository.findAll();
        assertThat(events).hasSize(1);
        assertThat(events.get(0).getEventType()).isEqualTo(TaskEventType.BLOCKED_CHANGED);
        assertThat(events.get(0).getOldValue()).isEmpty();
        assertThat(events.get(0).getNewValue()).isEqualTo("user@test.com");
    }

    @Test
    void updateTask_ShouldUpdateLabels_CreatingNewLabels() {
        UpdateTaskRequest request = new UpdateTaskRequest();
        request.setLabels(List.of("Escalated", "Security"));

        TaskResponse response = taskService.updateTask(testTask.getId(), request, "user@test.com");

        assertThat(response.getLabels()).containsExactly("Escalated", "Security");

        // Verify labels were created in the database
        assertThat(taskLabelRepository.findByName("Escalated")).isPresent();
        assertThat(taskLabelRepository.findByName("Security")).isPresent();

        List<TaskEvent> events = taskEventRepository.findAll();
        assertThat(events).hasSize(1);
        assertThat(events.get(0).getEventType()).isEqualTo(TaskEventType.LABELS_CHANGED);
    }

    @Test
    void updateTask_ShouldReuseExistingLabels() {
        // Pre-create a label
        TaskLabel existing = new TaskLabel("Compliance");
        entityManager.persist(existing);
        entityManager.flush();

        UpdateTaskRequest request = new UpdateTaskRequest();
        request.setLabels(List.of("Compliance", "NewLabel"));

        taskService.updateTask(testTask.getId(), request, "user@test.com");

        // Should not duplicate the existing label
        List<TaskLabel> allLabels = taskLabelRepository.findAll();
        long complianceCount = allLabels.stream()
            .filter(l -> l.getName().equals("Compliance"))
            .count();
        assertThat(complianceCount).isEqualTo(1);
    }

    @Test
    void updateTask_WithMultipleFields_ShouldCreateMultipleEvents() {
        UpdateTaskRequest request = new UpdateTaskRequest();
        request.setPriority(TaskPriority.HIGH);
        request.setGroupId(2L);
        request.setBlocked(true);
        request.setLabels(List.of("Urgent"));

        TaskResponse response = taskService.updateTask(testTask.getId(), request, "user@test.com");

        assertThat(response.getPriority()).isEqualTo(TaskPriority.HIGH);
        assertThat(response.getGroupId()).isEqualTo(2L);
        assertThat(response.getBlocked()).isNotEqualTo("");
        assertThat(response.getLabels()).containsExactly("Urgent");

        List<TaskEvent> events = taskEventRepository.findAll();
        assertThat(events).hasSize(4);
    }

    @Test
    void updateTask_WithEmptyRequest_ShouldCreateNoEvents() {
        UpdateTaskRequest request = new UpdateTaskRequest();

        TaskResponse response = taskService.updateTask(testTask.getId(), request, "user@test.com");

        assertThat(response.getId()).isEqualTo(testTask.getId());
        assertThat(response.getPriority()).isEqualTo(TaskPriority.MEDIUM);

        List<TaskEvent> events = taskEventRepository.findAll();
        assertThat(events).isEmpty();
    }

    @Test
    void updateTask_WhenTaskNotFound_ShouldThrowException() {
        UpdateTaskRequest request = new UpdateTaskRequest();
        request.setPriority(TaskPriority.HIGH);

        assertThatThrownBy(() -> taskService.updateTask(9999L, request, "user@test.com"))
            .isInstanceOf(TaskNotFoundException.class)
            .hasMessageContaining("Task not found with id: 9999");
    }

    @Test
    void updateQuestionnaireTask_ShouldCreateAndUpdateLinkedTask() {
        UpdateTaskRequest request = new UpdateTaskRequest();
        request.setBlocked(true);
        request.setLabels(List.of("Escalated"));

        TaskResponse response = taskService.updateQuestionnaireTask(questionnaire.getId(), request, "user@test.com");

        assertThat(response.getQuestionnaireId()).isEqualTo(questionnaire.getId());
        assertThat(response.getBlocked()).isEqualTo("user@test.com");
        assertThat(response.getLabels()).containsExactly("Escalated");

        Task persistedTask = taskRepository.findByQuestionnaireId(questionnaire.getId()).orElseThrow();
        assertThat(persistedTask.getTitle()).isEqualTo("Questionnaire task");
        assertThat(persistedTask.getClientSupplier().getId()).isEqualTo(testClientSupplier.getId());
    }
}
