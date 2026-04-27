package com.exiger.supplierportal.dto.aboutpage.llm;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SupplierInherentResidualRiskLlmDto {
    private String riskDomain;
    private String inherentRisk;
    private String controlStrengthOrControlsPresent;
    private String residualRisk;
}
