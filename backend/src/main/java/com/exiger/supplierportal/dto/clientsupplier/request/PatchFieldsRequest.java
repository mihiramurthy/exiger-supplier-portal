package com.exiger.supplierportal.dto.clientsupplier.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

@Data
public class PatchFieldsRequest {
    @NotEmpty(message = "fields list must not be empty")
    @Valid
    private List<FieldUpdateRequest> fields;
}
