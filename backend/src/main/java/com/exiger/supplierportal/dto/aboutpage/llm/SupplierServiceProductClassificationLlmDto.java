package com.exiger.supplierportal.dto.aboutpage.llm;

import com.exiger.supplierportal.dto.aboutpage.llm.jackson.FlexibleBooleanDeserializer;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SupplierServiceProductClassificationLlmDto {
    private String primaryServiceCategory;
    private String subcategory;
    private String naicsIndustryCode;
    private String strategicSupplierType;
    @JsonDeserialize(using = FlexibleBooleanDeserializer.class)
    private Boolean soleSource;
}
