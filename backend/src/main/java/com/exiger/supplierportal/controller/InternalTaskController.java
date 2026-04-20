package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.task.internal.Response.InternalGetTaskResponse;
import com.exiger.supplierportal.dto.task.internal.Response.InternalTaskItemResponse;
import com.exiger.supplierportal.dto.task.internal.request.InternalGetTaskQueryParams;
import com.exiger.supplierportal.service.task.InternalTaskService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Internal Task", description = "Internal task endpoints based on questionnaire models")
@RestController
@RequestMapping("/api/internal/tasks")
@RequiredArgsConstructor
public class InternalTaskController {

    private final InternalTaskService internalTaskService;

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
}
