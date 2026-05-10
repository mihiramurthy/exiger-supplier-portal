package com.exiger.supplierportal.dto.task.internal.Response;

import lombok.Data;

import java.time.Instant;
import java.util.List;

@Data
public class InternalTaskItemResponse {

    private Long id;
    private String companyId;
    private String title;
    private String detail;
    private String priority;
    private List<String> labels;
    private String groupId;
    private String group;
    private String assigneeName;
    private String assigneeInitials;
    private String dueLabel;
    private String status;
    private String owner;
    private Instant completedAt;
    private Long questionnaireId;
}
