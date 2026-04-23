package com.exiger.supplierportal.dto.aboutpage.llm;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SupplierOperationalResilienceControlLlmDto {
    private String controlArea;
    private String status;
    private String evidence;
    private String residualRisk;
}
