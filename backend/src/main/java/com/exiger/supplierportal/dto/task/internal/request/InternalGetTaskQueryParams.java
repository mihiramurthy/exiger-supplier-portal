package com.exiger.supplierportal.dto.task.internal.request;

import lombok.Data;

@Data
public class InternalGetTaskQueryParams {

    private String supplierId;
    private String groupId;
    private String organizationId;
    private String assigneeUserId;
    private String label;
    private String status;
    private String priority;
    private DueBucket dueBucket;
    private Owner owner;
    private Boolean includeArchived = false;
    private String search;
    private Integer page;
    private Integer size;

    public enum DueBucket {
        OVERDUE,
        TODAY,
        NEXT_7_DAYS,
        LATER
    }

    public enum Owner {
        all,
        mine,
        group
    }
}