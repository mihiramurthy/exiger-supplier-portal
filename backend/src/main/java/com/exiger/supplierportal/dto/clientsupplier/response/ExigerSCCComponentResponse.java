package com.exiger.supplierportal.dto.clientsupplier.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

@Schema(description = "Response object for Exiger SCC Component data")
@Data
public class ExigerSCCComponentResponse {
    @Schema(description = "Unique identifier for the component")
    private String id;

    @Schema(description = "Date when the component was created")
    private String createdDate;

    @Schema(description = "Date component was last updated")
    private String lastmodifiedDate;

    @Schema(description = "Component part number")
    private String partNumber;

    @Schema(description = "Criticality level of the component")
    private String criticality;

    @Schema(description = "Description of the component")
    private String description;

    @Schema(description = "Risk Score as an integer value")
    private Integer overallRiskScore;

    @Schema(description = "Adjudication status ID associated with the component")
    private String adjudicationStatusId;
    
    @Schema(description = "Date of the last adjudication for the component")
    private String lastAdjudicationDate;
}
