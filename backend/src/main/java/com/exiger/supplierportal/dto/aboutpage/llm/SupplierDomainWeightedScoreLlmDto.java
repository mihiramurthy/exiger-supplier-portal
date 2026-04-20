package com.exiger.supplierportal.dto.aboutpage.llm;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

import java.math.BigDecimal;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SupplierDomainWeightedScoreLlmDto {
    private String domain;
    private BigDecimal weightPercentage;
    private BigDecimal score;
    private BigDecimal weightedTotal;
}
