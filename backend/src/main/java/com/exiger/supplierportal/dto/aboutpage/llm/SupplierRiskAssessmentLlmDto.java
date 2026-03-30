package com.exiger.supplierportal.dto.aboutpage.llm;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SupplierRiskAssessmentLlmDto {
    private String riskDomain;
    private String areaOrMetric;
    private String statusOrData;
    private String riskLevel;
    private String sourceOrEvidence;
}
