package com.exiger.supplierportal.dto.clientsupplier.response;

import lombok.Data;

import java.util.List;

@Data
public class PatchFieldsResponse {
    private List<FieldUpdateResult> results;

    public PatchFieldsResponse(List<FieldUpdateResult> results) {
        this.results = results;
    }
}
