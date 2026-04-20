package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.task.internal.Response.InternalGetTaskResponse;
import com.exiger.supplierportal.dto.task.internal.Response.InternalTaskItemResponse;
import com.exiger.supplierportal.dto.task.internal.request.InternalGetTaskQueryParams;
import com.exiger.supplierportal.dto.task.request.UpdateTaskRequest;
import com.exiger.supplierportal.exception.AccessDeniedException;
import com.exiger.supplierportal.exception.TaskNotFoundException;
import com.exiger.supplierportal.model.Questionnaire;
import com.exiger.supplierportal.repository.QuestionnaireRepository;
import com.exiger.supplierportal.security.AccessEvaluator;
import com.exiger.supplierportal.service.TaskService;
import com.exiger.supplierportal.service.task.InternalTaskService;
import com.exiger.supplierportal.util.AuthenticationUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Internal Task", description = "Internal task endpoints based on questionnaire models")
@RestController
@RequestMapping("/api/internal/tasks")
@RequiredArgsConstructor
public class InternalTaskController {

    private final InternalTaskService internalTaskService;
    private final TaskService taskService;
    private final QuestionnaireRepository questionnaireRepository;
    private final AccessEvaluator accessEvaluator;

    @Operation(summary = "Get internal tasks", description = "Returns tasks mapped from questionnaire data with query parameter filtering")
    @GetMapping
    public ResponseEntity<InternalGetTaskResponse> getTasks(
            @ModelAttribute InternalGetTaskQueryParams queryParams
    ) {
        return ResponseEntity.ok(internalTaskService.getTasks(queryParams));
    }

    @Operation(summary = "Get internal task by id", description = "Returns a single internal task mapped from questionnaire data")
    @GetMapping("/{taskId}")
    public ResponseEntity<InternalTaskItemResponse> getTaskById(
            @PathVariable Long taskId,
            @RequestParam(required = false) Boolean includeArchived
    ) {
        return internalTaskService.getTaskById(taskId, includeArchived)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @Operation(summary = "Update internal task fields", description = "Updates editable internal task metadata for a questionnaire-backed task")
    @PatchMapping("/{taskId}")
    public ResponseEntity<InternalTaskItemResponse> updateTask(
            @PathVariable Long taskId,
            @RequestBody UpdateTaskRequest request
    ) {
        Questionnaire questionnaire = questionnaireRepository.findForInternalTaskById(taskId, true).stream()
                .findFirst()
                .orElseThrow(() -> new TaskNotFoundException(taskId));

        Long clientSupplierId = questionnaire.getClientSupplier().getId();
        if (!accessEvaluator.isActive(clientSupplierId)) {
            throw new AccessDeniedException("You do not have access to update this task");
        }

        String userEmail = AuthenticationUtils.getUserEmail(
                SecurityContextHolder.getContext().getAuthentication());

        taskService.updateQuestionnaireTask(taskId, request, userEmail);
        return internalTaskService.getTaskById(taskId, true)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
