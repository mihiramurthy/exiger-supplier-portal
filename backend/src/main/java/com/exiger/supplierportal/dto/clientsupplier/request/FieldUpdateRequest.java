package com.exiger.supplierportal.dto.clientsupplier.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class FieldUpdateRequest {
    @NotBlank(message = "entityType is required")
    private String entityType;

    @NotNull(message = "entityId is required")
    private Long entityId;

    @NotBlank(message = "fieldName is required")
    private String fieldName;

    @NotNull(message = "updatedValue is required")
    private Object updatedValue;
}
