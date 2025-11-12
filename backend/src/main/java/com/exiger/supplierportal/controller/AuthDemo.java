package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.config.ApiTokenValidator;
import com.exiger.supplierportal.dto.clientsupplier.request.UserAccessRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.ApiErrorResponse;
import com.exiger.supplierportal.exception.AccessDeniedException;
import com.exiger.supplierportal.exception.InvalidApiTokenException;
import com.exiger.supplierportal.security.AccessEvaluator;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;

/**
 * This is an example controller to show authentication requirements of endpoints
 * /api/whoami requires users to be authenticated, while /api/hello allows for anonymous access
 * See config/SecurityConfig.java
 */
@Tag(name = "Testing Management", description = "Operations for Testing Authentication")
@RestController
@RequiredArgsConstructor
public class AuthDemo {
    private final ApiTokenValidator apiTokenValidator;
    private final AccessEvaluator accessEvaluator;

    @Operation(
        summary = "Anonymous access endpoint",
        description = "Returns the string 'anonymous access'. This endpoint allows anonymous access for testing purposes."
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Anonymous access message returned successfully")
    })
    @GetMapping("/api/hello")
    public String anon() {
        return "Anonymous access";
    }

    @Operation(
        summary = "Get authenticated user details",
        description = "Returns authentication details for the currently logged-in user. Requires OAuth2 authentication."
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Authentication details returned successfully"),
        @ApiResponse(
            responseCode = "401",
            description = "User not authenticated",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class))),
        @ApiResponse(
            responseCode = "403",
            description = "Access denied",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @GetMapping("/api/whoami")
    public String whoami(Authentication authentication) {
        return authentication.getDetails().toString();
    }

    @GetMapping("/api/admin")
    public String admin(
        @Valid @RequestBody UserAccessRequest request,
        @RequestHeader(value = "Authorization", required = false)
        @Parameter(description = "Bearer token for API authentication", example = "Bearer your-api-token")
        String authHeader) {
        if (authHeader == null) {
            throw new InvalidApiTokenException("Missing Authorization header");
        }

        if (!accessEvaluator.isAdmin(request.getClientSupplierId())) {
            throw new AccessDeniedException("not admin!");
        }

        apiTokenValidator.validateApiToken(authHeader);
        return "You are an admin!";
    }
}



