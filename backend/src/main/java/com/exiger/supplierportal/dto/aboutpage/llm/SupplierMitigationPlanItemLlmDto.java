package com.exiger.supplierportal.dto.aboutpage.llm;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SupplierMitigationPlanItemLlmDto {
    private String riskIdentified;
    private String mitigationAction;
    private String owner;
    /** ISO-8601 date string (yyyy-MM-dd) or null */
    private String deadlineDate;
    private String status;
}
