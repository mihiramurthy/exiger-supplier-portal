package com.exiger.supplierportal.dto.aboutpage.llm;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SupplierCriticalityFactorLlmDto {
    private String factorName;
    private Integer rating;
    private String rationale;
}
