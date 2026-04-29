package com.exiger.supplierportal.dto.aboutpage.llm;

import com.exiger.supplierportal.dto.aboutpage.llm.jackson.FlexibleBigDecimalDeserializer;
import com.exiger.supplierportal.dto.aboutpage.llm.jackson.StringOrStringArrayToStringDeserializer;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import lombok.Data;

import java.math.BigDecimal;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SupplierUltimateBeneficialOwnerLlmDto {
    private String ownerName;
    @JsonDeserialize(using = FlexibleBigDecimalDeserializer.class)
    private BigDecimal ownershipPercentage;

    @JsonDeserialize(using = StringOrStringArrayToStringDeserializer.class)
    private String riskFlags;
}
