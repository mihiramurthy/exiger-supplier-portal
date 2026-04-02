package com.exiger.supplierportal.dto.clientsupplier.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

@Data
@Schema(description = "Compact SCC product details for a supplier-client relationship")
public class ExigerSCCProductDetailsResponse {
    @Schema(description = "Product number derived from SCC component data", example = "EH-305C")
    private String productNumber;

    @Schema(description = "Product description derived from SCC component data", example = "Ford F-150 Lightning Battery Pack")
    private String productDescription;

    @Schema(description = "Product category display name", example = "Electric & Hybrid")
    private String productCategory;

    @Schema(description = "Product criticality derived from SCC component data", example = "MEDIUM")
    private String criticality;

    @Schema(description = "Product risk score derived from SCC component data", example = "18")
    private Integer overallRiskScore;

    @Schema(description = "Primary manufacturer details associated with the product")
    private Manufacturer manufacturer;

    @Schema(description = "Number of components associated with the product", example = "31")
    private Integer componentCount;

    @Schema(description = "Number of companies associated with the product", example = "18")
    private Integer companyCount;

    @Schema(description = "Primary component last adjudication timestamp", example = "2026-02-05T14:18:10.000000Z")
    private String lastAdjudicationDate;

    @Data
    @Schema(description = "Manufacturer summary for the product")
    public static class Manufacturer {
        @Schema(description = "Manufacturer name", example = "Ford Werke")
        private String name;

        @Schema(description = "Manufacturer city", example = "Cologne")
        private String city;

        @Schema(description = "Manufacturer country", example = "Germany")
        private String country;

        @Schema(description = "Manufacturer website", example = "https://www.ford.de")
        private String website;
    }
}
