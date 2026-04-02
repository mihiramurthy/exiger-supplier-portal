package com.exiger.supplierportal.controller.exiger;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCSupplierProductsResponse;
import com.exiger.supplierportal.service.ClientSupplierService;
import com.exiger.supplierportal.service.exiger.ExigerSCCService;
import com.exiger.supplierportal.util.AuthenticationUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Exiger SCC API", description = "Operations for Exiger SCC reference lookups")
@RestController
@RequestMapping("/api/exiger/scc")
@RequiredArgsConstructor
@Slf4j
public class ExigerSCCController {

        private final ExigerSCCService exigerSCCService;

        private final ClientSupplierService clientSupplierService;


        @Operation(
                summary = "Get aggregated SCC products for a supplier",
                description = "Returns a list of SCC product records for the supplier-client relationship. "
                        + "If supplierId is omitted, it is resolved from the authenticated user's relationship for the client."
        )
        @ApiResponses(value = {
                @ApiResponse(responseCode = "200", description = "Products retrieved successfully"),
                @ApiResponse(responseCode = "400", description = "Invalid client or supplier request"),
                @ApiResponse(responseCode = "404", description = "Client-supplier relationship not found"),
                @ApiResponse(responseCode = "500", description = "Internal server error")
        })
        @GetMapping("/products")
        public ResponseEntity<ExigerSCCSupplierProductsResponse> getSupplierProducts(
                Authentication authentication,
                @RequestParam @NotBlank(message = "clientId parameter is required") String clientId,
                @RequestParam(required = false) String supplierId) {

                String resolvedSupplierId = supplierId;
                if (resolvedSupplierId == null || resolvedSupplierId.isBlank()) {
                String userEmail = AuthenticationUtils.getUserEmail(authentication);
                resolvedSupplierId = clientSupplierService
                        .getRelationshipByClientIdUserEmail(clientId, userEmail)
                        .getSupplierId();
                }

                return ResponseEntity.ok(exigerSCCService.getSupplierProducts(clientId, resolvedSupplierId));
        }

        // TODO: This operation is very expensive - it requires iterating through all of a supplier's client relationships and aggregating product data across each one.
        // Consider implementing caching or pagination if this endpoint is expected to return large result sets or be called frequently.
        //     @Operation(
        //             summary = "Get aggregated SCC products across all clients for the authenticated supplier",
        //             description = "Returns a flattened list of SCC product records across every active client relationship "
        //                     + "available to the authenticated supplier user."
        //     )
        //     @ApiResponses(value = {
        //             @ApiResponse(responseCode = "200", description = "Products retrieved successfully"),
        //             @ApiResponse(responseCode = "400", description = "Invalid request"),
        //             @ApiResponse(responseCode = "500", description = "Internal server error")
        //     })
        //     @GetMapping("/products/all-clients")
        //     public ResponseEntity<List<ExigerSCCProductDetailsResponse>> getSupplierProductsAcrossAllClients(
        //             Authentication authentication) {

        //         String userEmail = AuthenticationUtils.getUserEmail(authentication);
        //         return ResponseEntity.ok(exigerSCCService.getSupplierProductsAcrossAllClients(userEmail));
        //     }


}


