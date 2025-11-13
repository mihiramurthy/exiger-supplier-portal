package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.clientsupplier.response.ApiErrorResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.UserPermissionResponse;
import com.exiger.supplierportal.service.UserAccessService;
import com.exiger.supplierportal.util.AuthenticationUtils;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;

/**
 * REST Controller for managing user permissions.
 * Provides API endpoint to retrieve permissions for the authenticated user.
 */
@Tag(name = "Permission Management", description = "Operations for retrieving user permissions")
@RestController
@RequestMapping("/api/permissions")
@Validated
@RequiredArgsConstructor
public class PermissionController {

    private final UserAccessService userAccessService;

    /**
     * Get all permissions for the authenticated user, optionally filtered by client-supplier relationship.
     *
     * @param authentication The Okta authentication object
     * @param clientId optional client ID to filter by
     * @param supplierId optional supplier ID to filter by (requires clientId)
     * @return List of UserPermissionResponse with detailed permission information
     */
    @Operation(
        summary = "Get user permissions",
        description = "Retrieves all permissions for the authenticated user. Optionally filter by client-supplier relationship using clientId and supplierId query parameters. Requires OAuth2 authentication."
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Permissions retrieved successfully"),
        @ApiResponse(
            responseCode = "401",
            description = "User not authenticated",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class))),
        @ApiResponse(
            responseCode = "404",
            description = "Client-supplier relationship not found",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @GetMapping
    public ResponseEntity<List<UserPermissionResponse>> getUserPermissions(
            Authentication authentication,
            @Parameter(description = "Optional client ID to filter by", example = "demo-client")
            @RequestParam(required = false) String clientId,
            @Parameter(description = "Optional supplier ID to filter by (requires clientId)", example = "supplier-123")
            @RequestParam(required = false) String supplierId) {

        // Validate that if supplierId is provided, clientId must also be provided
        if (supplierId != null && clientId == null) {
            throw new IllegalArgumentException("supplierId requires clientId to be provided");
        }

        String userEmail = AuthenticationUtils.getUserEmail(authentication);
        List<UserPermissionResponse> permissions = userAccessService.getUserPermissions(userEmail, clientId, supplierId);
        return ResponseEntity.ok(permissions);
    }
}

