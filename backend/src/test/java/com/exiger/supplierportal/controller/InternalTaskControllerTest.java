package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.exception.ApiExceptionHandler;
import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.model.Questionnaire;
import com.exiger.supplierportal.repository.QuestionnaireRepository;
import com.exiger.supplierportal.security.AccessEvaluator;
import com.exiger.supplierportal.service.TaskService;
import com.exiger.supplierportal.dto.task.internal.Response.InternalGetTaskResponse;
import com.exiger.supplierportal.dto.task.internal.Response.InternalTaskItemResponse;
import com.exiger.supplierportal.dto.task.request.UpdateTaskRequest;
import com.exiger.supplierportal.service.task.InternalTaskService;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class InternalTaskControllerTest {

    private MockMvc mockMvc;

    @Mock
    private InternalTaskService internalTaskService;

    @Mock
    private TaskService taskService;

    @Mock
    private QuestionnaireRepository questionnaireRepository;

    @Mock
    private AccessEvaluator accessEvaluator;

    @InjectMocks
    private InternalTaskController internalTaskController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(internalTaskController)
                .setControllerAdvice(new ApiExceptionHandler())
                .build();

        SecurityContextHolder.clearContext();
    }

    @Test
    void getTasks_shouldReturnTaskListResponse() throws Exception {
        InternalTaskItemResponse item = new InternalTaskItemResponse();
        item.setId(101L);
        item.setCompanyId("Pacnet");
        item.setTitle("Complete onboarding questionnaire");
        item.setOwner("mine");
        item.setQuestionnaireId(93L);

        InternalGetTaskResponse response = new InternalGetTaskResponse();
        response.setItems(List.of(item));
        response.setCount(1L);

        when(internalTaskService.getTasks(any())).thenReturn(response);

        mockMvc.perform(get("/api/internal/tasks")
                        .param("supplierId", "supplier-1")
                        .param("owner", "mine"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.count").value(1))
                .andExpect(jsonPath("$.items[0].id").value(101))
                .andExpect(jsonPath("$.items[0].companyId").value("Pacnet"))
                .andExpect(jsonPath("$.items[0].owner").value("mine"))
                .andExpect(jsonPath("$.items[0].questionnaireId").value(93));
    }

    @Test
    void getTasks_withInvalidDueBucket_shouldReturnBadRequest() throws Exception {
        mockMvc.perform(get("/api/internal/tasks")
                        .param("dueBucket", "tomorrow"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Validation failed"));
    }

    @Test
    void getTaskById_shouldReturnTaskWhenFound() throws Exception {
        InternalTaskItemResponse item = new InternalTaskItemResponse();
        item.setId(101L);
        item.setQuestionnaireId(93L);
        item.setTitle("Complete onboarding questionnaire");

        when(internalTaskService.getTaskById(101L, false)).thenReturn(Optional.of(item));

        mockMvc.perform(get("/api/internal/tasks/101")
                        .param("includeArchived", "false"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(101))
                .andExpect(jsonPath("$.questionnaireId").value(93))
                .andExpect(jsonPath("$.title").value("Complete onboarding questionnaire"));
    }

    @Test
    void getTaskById_shouldReturnNotFoundWhenMissing() throws Exception {
        when(internalTaskService.getTaskById(999L, null)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/internal/tasks/999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void updateTask_shouldPatchQuestionnaireBackedTask() throws Exception {
        OidcUser oidcUser = mock(OidcUser.class);
        when(oidcUser.getAttribute("preferred_username")).thenReturn("test@example.com");
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(oidcUser, null, List.of()));

        Questionnaire questionnaire = new Questionnaire();
        questionnaire.setId(93L);
        ClientSupplier clientSupplier = new ClientSupplier();
        clientSupplier.setId(100L);
        questionnaire.setClientSupplier(clientSupplier);

        InternalTaskItemResponse item = new InternalTaskItemResponse();
        item.setId(101L);
        item.setQuestionnaireId(93L);
        item.setStatus("blocked");

        when(questionnaireRepository.findForInternalTaskById(101L, true)).thenReturn(List.of(questionnaire));
        when(accessEvaluator.isActive(100L)).thenReturn(true);
        when(internalTaskService.getTaskById(101L, true)).thenReturn(Optional.of(item));

        mockMvc.perform(patch("/api/internal/tasks/101")
                        .contentType("application/json")
                        .content("{\"blocked\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(101))
                .andExpect(jsonPath("$.status").value("blocked"));

        verify(taskService).updateQuestionnaireTask(eq(101L), any(UpdateTaskRequest.class), eq("test@example.com"));
    }
}
