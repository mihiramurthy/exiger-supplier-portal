package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.clientsupplier.request.PatchFieldsRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.PatchFieldsResponse;
import com.exiger.supplierportal.service.aboutpage.SupplierFieldService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Supplier Fields", description = "Admin field override operations for supplier about page data")
@RestController
@RequestMapping("/api/suppliers")
@RequiredArgsConstructor
public class SupplierFieldController {

    private final SupplierFieldService supplierFieldService;

    @Operation(
        summary = "Override supplier about page fields",
        description = "Allows admins to override individual field values on any of the 15 about page entity tables. " +
                "Each overridden field is marked with confidence=1.0 and protected from future re-enrichment. " +
                "One failed field does not fail the entire request."
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Field updates processed (check individual results for status)"),
        @ApiResponse(responseCode = "400", description = "Invalid request body"),
        @ApiResponse(responseCode = "404", description = "Supplier profile not found")
    })
    @PatchMapping("/{clientSupplierId}/fields")
    public ResponseEntity<PatchFieldsResponse> patchFields(
            @PathVariable Long clientSupplierId,
            @Valid @RequestBody PatchFieldsRequest request) {
        // TODO: Check if user is admin (super admin restriction will come later)
        PatchFieldsResponse response = supplierFieldService.patchFields(clientSupplierId, request);
        return ResponseEntity.ok(response);
    }
}
