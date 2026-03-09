package com.exiger.supplierportal.dto.clientsupplier.response;

import java.util.Map;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

@Data
public class ExigerSCCLocationResponse {
    @Schema(description = "Location ID associated with the company")
    private String locationId;

    @Schema(description = "Date when the location record was created")
    private String createdDate;

    @Schema(description = "Date when the location record was last updated")
    private String lastModifiedDate;

    @Schema(description = "Id of the company associated with the location")
    private String companyId; 
    
    @Schema(description = "Id of adjudication status associated with the location")
    private String adjudicationStatusId;

    @Schema(description = "Id of the third party associated with the location")
    private String thirdPartyId;

    @Schema(description = "Criticality")
    private String criticality;

    @Schema(description = "Dictionary of any additional attributes related to the location")
    private Map<String, Object> customAttributesData;

    // Unvalidated Location Data
    @Schema(description = "Country of the location")
    private String country;

    @Schema(description = "Language used at company")
    private String language;

    @Schema(description = "Postal code of the location")
    private String postCode;

    @Schema(description = "Region of location")
    private String region;

    @Schema(description = "full address of the location")
    private String fullAddress;
}
