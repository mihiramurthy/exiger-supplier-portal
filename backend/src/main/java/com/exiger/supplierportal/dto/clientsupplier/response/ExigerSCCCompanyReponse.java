package com.exiger.supplierportal.dto.clientsupplier.response;

import java.util.HashMap;
import java.util.Map;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

@Schema(description = "Response object for Exiger SCC Company data")
@Data
public class ExigerSCCCompanyResponse {
    @Schema(description = "Unique identifier for the company")
    private String companyId;

    @Schema(description = "Date when the company record was created")
    private String createdDate;

    @Schema(description = "Date when the company record was last updated")
    private String lastModifiedDate;

    @Schema(description = "Additional attributes for the company")
    private Map<String, Object> customAttributesData;

    @Schema(description = "Adjudication status ID associated with the company")
    private String adjudicationStatusId;

    @Schema(description = "Id for the third party associated with the company")
    private String thirdPartyId;

    // Unvalidated Company Data
    @Schema(description = "Name of the company")
    private String name;

    @Schema(description = "Company website URL")
    private String website;

    @Schema(description = "Language preference (e.g., 'en')")
    private String language;

    @Schema(description = "Organizational unit or division")
    private String unit;

    @Schema(description = "Building number of the address")
    private String buildingNumber;

    @Schema(description = "Street address")
    private String streetAddress;

    @Schema(description = "City name")
    private String city;

    @Schema(description = "County or region name")
    private String county;

    @Schema(description = "District name")
    private String district;

    @Schema(description = "State or province name")
    private String state;

    @Schema(description = "Postal code")
    private String postCode;

    @Schema(description = "Country where the company is located")
    private String country;

    @Schema(description = "Full formatted address")
    private String fullAddress;

    @Schema(description = "Industry classification code")
    private String industryCode;

    @Schema(description = "Additional dynamic attributes")
    private Map<String, Object> additionalAttributes = new HashMap<>();
}