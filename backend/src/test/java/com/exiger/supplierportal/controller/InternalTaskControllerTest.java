package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.exception.ApiExceptionHandler;
import com.exiger.supplierportal.dto.task.internal.Response.InternalGetTaskResponse;
import com.exiger.supplierportal.dto.task.internal.Response.InternalTaskItemResponse;
import com.exiger.supplierportal.service.task.InternalTaskService;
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
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class InternalTaskControllerTest {

    private MockMvc mockMvc;

    @Mock
    private InternalTaskService internalTaskService;

    @InjectMocks
    private InternalTaskController internalTaskController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(internalTaskController)
                .setControllerAdvice(new ApiExceptionHandler())
                .build();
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
}
