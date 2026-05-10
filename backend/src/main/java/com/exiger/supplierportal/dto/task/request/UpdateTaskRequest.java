package com.exiger.supplierportal.dto.task.request;

import com.exiger.supplierportal.enums.TaskPriority;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.util.List;

@Schema(description = "Request DTO for partially updating a task. All fields are optional.")
@Data
public class UpdateTaskRequest {

    @Schema(description = "New priority level", example = "CRITICAL")
    private TaskPriority priority;

    @Schema(description = "ID of the group to assign the task to", example = "3")
    private Long groupId;

    @Schema(description = "List of label names to apply to the task", example = "[\"Escalated\", \"Security\"]")
    private List<String> labels;

    @Schema(description = "Whether the task is blocked", example = "true")
    private Boolean blocked;
}
