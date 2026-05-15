package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.task.request.UpdateTaskRequest;
import com.exiger.supplierportal.dto.task.response.TaskResponse;
import com.exiger.supplierportal.enums.TaskPriority;
import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.model.Task;
import com.exiger.supplierportal.repository.TaskRepository;
import com.exiger.supplierportal.security.AccessEvaluator;
import com.exiger.supplierportal.service.TaskService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.util.List;
import java.util.Optional;

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TaskControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private TaskService taskService;

    @MockitoBean
    private TaskRepository taskRepository;

    @MockitoBean
    private AccessEvaluator accessEvaluator;

    private RequestPostProcessor mockAuthentication(String userEmail) {
        OidcUser oidcUser = mock(OidcUser.class);
        when(oidcUser.getAttribute("preferred_username")).thenReturn(userEmail);

        Authentication auth =
            new UsernamePasswordAuthenticationToken(oidcUser, null, List.of());

        return SecurityMockMvcRequestPostProcessors.authentication(auth);
    }

    private Task createMockTask(Long taskId, Long clientSupplierId) {
        ClientSupplier cs = new ClientSupplier();
        cs.setId(clientSupplierId);

        Task task = new Task();
        task.setId(taskId);
        task.setClientSupplier(cs);
        return task;
    }

    @Test
    void updateTask_WithAllFields_ShouldReturnOk() throws Exception {
        Long taskId = 1L;

        UpdateTaskRequest request = new UpdateTaskRequest();
        request.setPriority(TaskPriority.CRITICAL);
        request.setGroupId(3L);
        request.setLabels(List.of("Escalated", "Security"));
        request.setBlocked(true);

        Task task = createMockTask(taskId, 100L);

        TaskResponse response = new TaskResponse();
        response.setId(taskId);
        response.setPriority(TaskPriority.CRITICAL);
        response.setGroupId(3L);
        response.setLabels(List.of("Escalated", "Security"));
        response.setBlocked("test@example.com");

        when(taskRepository.findById(taskId)).thenReturn(Optional.of(task));
        when(accessEvaluator.isActive(100L)).thenReturn(true);
        when(taskService.updateTask(eq(taskId), any(UpdateTaskRequest.class), eq("test@example.com")))
            .thenReturn(response);

        mockMvc.perform(
            patch("/api/tasks/{taskId}", taskId)
                .with(mockAuthentication("test@example.com"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request))
        )
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(taskId))
            .andExpect(jsonPath("$.priority").value("CRITICAL"))
            .andExpect(jsonPath("$.groupId").value(3))
            .andExpect(jsonPath("$.labels[0]").value("Escalated"))
            .andExpect(jsonPath("$.labels[1]").value("Security"))
            .andExpect(jsonPath("$.blocked").value("test@example.com"));
    }

    @Test
    void updateTask_WithPartialFields_ShouldReturnOk() throws Exception {
        Long taskId = 1L;

        UpdateTaskRequest request = new UpdateTaskRequest();
        request.setPriority(TaskPriority.LOW);

        Task task = createMockTask(taskId, 100L);

        TaskResponse response = new TaskResponse();
        response.setId(taskId);
        response.setPriority(TaskPriority.LOW);

        when(taskRepository.findById(taskId)).thenReturn(Optional.of(task));
        when(accessEvaluator.isActive(100L)).thenReturn(true);
        when(taskService.updateTask(eq(taskId), any(UpdateTaskRequest.class), eq("test@example.com")))
            .thenReturn(response);

        mockMvc.perform(
            patch("/api/tasks/{taskId}", taskId)
                .with(mockAuthentication("test@example.com"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request))
        )
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.priority").value("LOW"));
    }

    @Test
    void updateTask_WhenTaskNotFound_ShouldReturn404() throws Exception {
        Long taskId = 99L;

        when(taskRepository.findById(taskId)).thenReturn(Optional.empty());

        UpdateTaskRequest request = new UpdateTaskRequest();
        request.setPriority(TaskPriority.HIGH);

        mockMvc.perform(
            patch("/api/tasks/{taskId}", taskId)
                .with(mockAuthentication("test@example.com"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request))
        )
            .andExpect(status().isNotFound())
            .andExpect(content().string(containsString("Task not found")));
    }

    @Test
    void updateTask_WhenNotActive_ShouldReturn403() throws Exception {
        Long taskId = 1L;

        Task task = createMockTask(taskId, 100L);

        when(taskRepository.findById(taskId)).thenReturn(Optional.of(task));
        when(accessEvaluator.isActive(100L)).thenReturn(false);

        UpdateTaskRequest request = new UpdateTaskRequest();
        request.setPriority(TaskPriority.HIGH);

        mockMvc.perform(
            patch("/api/tasks/{taskId}", taskId)
                .with(mockAuthentication("test@example.com"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request))
        )
            .andExpect(status().isForbidden())
            .andExpect(content().string(containsString("You do not have access to update this task")));
    }

    @Test
    void updateTask_WithInvalidEnum_ShouldReturn400() throws Exception {
        Long taskId = 1L;

        mockMvc.perform(
            patch("/api/tasks/{taskId}", taskId)
                .with(mockAuthentication("test@example.com"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"priority\": \"INVALID\"}")
        )
            .andExpect(status().isBadRequest());
    }

    @Test
    void updateTask_WithEmptyBody_ShouldReturnOk() throws Exception {
        Long taskId = 1L;

        Task task = createMockTask(taskId, 100L);

        TaskResponse response = new TaskResponse();
        response.setId(taskId);

        when(taskRepository.findById(taskId)).thenReturn(Optional.of(task));
        when(accessEvaluator.isActive(100L)).thenReturn(true);
        when(taskService.updateTask(eq(taskId), any(UpdateTaskRequest.class), eq("test@example.com")))
            .thenReturn(response);

        mockMvc.perform(
            patch("/api/tasks/{taskId}", taskId)
                .with(mockAuthentication("test@example.com"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}")
        )
            .andExpect(status().isOk());
    }
}
