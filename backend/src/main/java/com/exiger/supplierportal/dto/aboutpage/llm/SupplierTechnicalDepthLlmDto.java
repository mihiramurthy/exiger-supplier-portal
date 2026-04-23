package com.exiger.supplierportal.dto.aboutpage.llm;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SupplierTechnicalDepthLlmDto {
    private String capabilityName;
    private String keySpecs;
    private String standardsSystems;
    private String redundancyDetails;
}
