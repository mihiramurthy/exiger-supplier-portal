package com.exiger.supplierportal.dto.clientsupplier.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.util.List;

@Data
@Schema(description = "Compact SCC products response for a supplier-client relationship")
public class ExigerSCCSupplierProductsResponse {
    @Schema(description = "Client identifier", example = "client_1275")
    private String clientId;

    @Schema(description = "Supplier identifier", example = "supplier-123")
    private String supplierId;

    @Schema(description = "Supplier summary")
    private Supplier supplier;

    @Schema(description = "Products supplied to the client")
    private List<ExigerSCCProductDetailsResponse> products;

    @Data
    @Schema(description = "Supplier summary for the response")
    public static class Supplier {
        @Schema(description = "Supplier display name", example = "Pacnet")
        private String name;
    }
}
