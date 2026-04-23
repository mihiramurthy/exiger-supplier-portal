package com.exiger.supplierportal.dto.aboutpage.llm;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SupplierServiceProductClassificationLlmDto {
    private String primaryServiceCategory;
    private String subcategory;
    private String naicsIndustryCode;
    private String strategicSupplierType;
    private Boolean soleSource;
}
