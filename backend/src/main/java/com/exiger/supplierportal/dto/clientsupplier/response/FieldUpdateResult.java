package com.exiger.supplierportal.dto.clientsupplier.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Data;

@Data
@JsonInclude(JsonInclude.Include.NON_NULL)
public class FieldUpdateResult {
    private String entityType;
    private Long entityId;
    private String fieldName;
    private Object updatedValue;
    private String status;
    private String error;

    public static FieldUpdateResult success(String entityType, Long entityId, String fieldName, Object updatedValue) {
        FieldUpdateResult result = new FieldUpdateResult();
        result.setEntityType(entityType);
        result.setEntityId(entityId);
        result.setFieldName(fieldName);
        result.setUpdatedValue(updatedValue);
        result.setStatus("success");
        return result;
    }

    public static FieldUpdateResult error(String entityType, Long entityId, String fieldName, Object updatedValue, String error) {
        FieldUpdateResult result = new FieldUpdateResult();
        result.setEntityType(entityType);
        result.setEntityId(entityId);
        result.setFieldName(fieldName);
        result.setUpdatedValue(updatedValue);
        result.setStatus("error");
        result.setError(error);
        return result;
    }
}
