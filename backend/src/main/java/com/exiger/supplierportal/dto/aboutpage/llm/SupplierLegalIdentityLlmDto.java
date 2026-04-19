package com.exiger.supplierportal.dto.aboutpage.llm;

import com.exiger.supplierportal.dto.aboutpage.llm.jackson.StringOrStringArrayToStringDeserializer;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import lombok.Data;

import java.util.List;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SupplierLegalIdentityLlmDto {
    private String legalName;

    @JsonDeserialize(using = StringOrStringArrayToStringDeserializer.class)
    private String dbaNames;

    @JsonDeserialize(using = StringOrStringArrayToStringDeserializer.class)
    private String registrationNumbers;

    @JsonDeserialize(using = StringOrStringArrayToStringDeserializer.class)
    private String dunsUei;

    @JsonDeserialize(using = StringOrStringArrayToStringDeserializer.class)
    private String taxId;
    private String countryOfIncorporation;
    private Integer yearEstablished;
    private String ownershipType;
    private String parentCompany;
    private String sanctionsScreeningStatus;
    private String adverseMediaScreeningStatus;
    private List<SupplierUltimateBeneficialOwnerLlmDto> ultimateBeneficialOwners;
}
