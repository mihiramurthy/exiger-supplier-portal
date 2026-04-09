package com.exiger.supplierportal.dto.task.response;

import com.exiger.supplierportal.enums.TaskPriority;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.time.Instant;
import java.util.List;

@Schema(description = "Response object for a task")
@Data
public class TaskResponse {

    private Long id;
    private Long clientSupplierId;
    private String title;
    private String description;
    private TaskPriority priority;
    private boolean blocked;
    private Instant dueAt;
    private Instant completedAt;
    private Long groupId;
    private Long questionnaireId;
    private List<String> labels;
    private String createdBy;
    private String updatedBy;
    private Instant createdAt;
    private Instant updatedAt;
}
