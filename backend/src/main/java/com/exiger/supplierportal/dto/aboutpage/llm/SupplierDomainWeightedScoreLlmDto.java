package com.exiger.supplierportal.dto.aboutpage.llm;

import com.exiger.supplierportal.dto.aboutpage.llm.jackson.FlexibleBigDecimalDeserializer;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import lombok.Data;

import java.math.BigDecimal;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SupplierDomainWeightedScoreLlmDto {
    private String domain;
    @JsonDeserialize(using = FlexibleBigDecimalDeserializer.class)
    private BigDecimal weightPercentage;
    @JsonDeserialize(using = FlexibleBigDecimalDeserializer.class)
    private BigDecimal score;
    @JsonDeserialize(using = FlexibleBigDecimalDeserializer.class)
    private BigDecimal weightedTotal;
}
