package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.aboutpage.SupplierAboutPageResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ApiErrorResponse;
import com.exiger.supplierportal.exception.AccessDeniedException;
import com.exiger.supplierportal.security.AccessEvaluator;
import com.exiger.supplierportal.service.aboutpage.SupplierAboutPageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Supplier About Page", description = "Retrieve full about page data for a supplier")
@RestController
@RequestMapping("/api/suppliers")
@RequiredArgsConstructor
public class SupplierAboutPageController {

    private final SupplierAboutPageService supplierAboutPageService;
    private final AccessEvaluator accessEvaluator;

    @Operation(
            summary = "Get all about page data for a supplier",
            description = "Returns the complete about page profile for a supplier, including legal identity, " +
                    "capabilities, risk assessments, criticality factors, and all related entity sections."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "About page data retrieved successfully",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = SupplierAboutPageResponse.class))),
            @ApiResponse(responseCode = "403", description = "Access denied — user is not linked to this supplier",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Supplier profile not found",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @GetMapping("/{supplierId}/about")
    public ResponseEntity<SupplierAboutPageResponse> getAboutPageData(
            @Parameter(description = "ID of the client", example = "CLIENT-001")
            @RequestParam String clientId,
            @Parameter(description = "ID of the supplier", example = "abc-123")
            @PathVariable String supplierId) {
        if (!accessEvaluator.isActive(clientId, supplierId)) {
            throw new AccessDeniedException("User does not have access to this supplier");
        }
        return ResponseEntity.ok(supplierAboutPageService.getAboutPageData(clientId, supplierId));
    }
}
