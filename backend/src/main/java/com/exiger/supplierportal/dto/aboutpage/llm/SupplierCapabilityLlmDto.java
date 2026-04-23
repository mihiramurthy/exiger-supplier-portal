package com.exiger.supplierportal.dto.aboutpage.llm;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SupplierCapabilityLlmDto {
    private String capabilityDomain;
    private String description;
    private String inHouseOrOutsourced;
    private String location;
    private String capacityHighlights;
}
