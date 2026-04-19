package com.exiger.supplierportal.dto.aboutpage.llm;

import com.exiger.supplierportal.dto.aboutpage.llm.jackson.IntegerOrRatingStringDeserializer;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SupplierCriticalityFactorLlmDto {
    private String factorName;

    @JsonDeserialize(using = IntegerOrRatingStringDeserializer.class)
    private Integer rating;

    private String rationale;
}
