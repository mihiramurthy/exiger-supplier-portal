package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.clientsupplier.response.ApiErrorResponse;
import com.exiger.supplierportal.dto.task.request.UpdateTaskRequest;
import com.exiger.supplierportal.dto.task.response.TaskResponse;
import com.exiger.supplierportal.exception.AccessDeniedException;
import com.exiger.supplierportal.exception.TaskNotFoundException;
import com.exiger.supplierportal.model.Task;
import com.exiger.supplierportal.repository.TaskRepository;
import com.exiger.supplierportal.security.AccessEvaluator;
import com.exiger.supplierportal.service.TaskService;
import com.exiger.supplierportal.util.AuthenticationUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Task Management", description = "Endpoints for managing tasks")
@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;
    private final TaskRepository taskRepository;
    private final AccessEvaluator accessEvaluator;

    @Operation(summary = "Partially update a task", description = "Updates provided fields on a task. All fields are optional.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Task updated successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid request data",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class))),
        @ApiResponse(responseCode = "403", description = "Access denied",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class))),
        @ApiResponse(responseCode = "404", description = "Task not found",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @PatchMapping("/{taskId}")
    public ResponseEntity<TaskResponse> updateTask(
        @Parameter(description = "ID of the task to update")
        @PathVariable Long taskId,
        @RequestBody UpdateTaskRequest request
    ) {
        Task task = taskRepository.findById(taskId)
            .orElseThrow(() -> new TaskNotFoundException(taskId));

        Long clientSupplierId = task.getClientSupplier().getId();
        if (!accessEvaluator.isActive(clientSupplierId)) {
            throw new AccessDeniedException("You do not have access to update this task");
        }

        String userEmail = AuthenticationUtils.getUserEmail(
            SecurityContextHolder.getContext().getAuthentication());

        TaskResponse updated = taskService.updateTask(taskId, request, userEmail);
        return ResponseEntity.ok(updated);
    }
}
