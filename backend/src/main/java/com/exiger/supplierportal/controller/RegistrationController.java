package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.config.ApiTokenValidator;
import com.exiger.supplierportal.dto.clientsupplier.request.RegistrationRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.ApiErrorResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.RegistrationResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.TokenVerificationResponse;
import com.exiger.supplierportal.exception.InvalidApiTokenException;
import com.exiger.supplierportal.exception.RegistrationException;
import com.exiger.supplierportal.service.RegistrationService;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.UUID;

/**
 * REST Controller for managing supplier registration.
 * Provides API endpoint to complete registration using a one-time token.
 */
@Tag(name = "Registration Management", description = "Operations for managing supplier registration")
@RestController
@RequestMapping("/api")
@Validated
@RequiredArgsConstructor
public class RegistrationController {

    private final RegistrationService registrationService;
    private final ApiTokenValidator apiTokenValidator;

    /**
     * Process supplier registration with token validation and Okta account creation.
     *
     * @param token Registration token from the URL
     * @param request User email, first and last name collected from the form
     * @return RegistrationResponse with success, message, and user email
     */
    @Operation(
        summary = "Register a supplier",
        description = "Validates a registration token, creates the user account and access, provisions Okta, and finalizes registration."
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Registration processed successfully"),
        @ApiResponse(
            responseCode = "400",
            description = "Invalid token or request data",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class))),
        @ApiResponse(
            responseCode = "401",
            description = "Invalid or missing API token",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @PostMapping("/register")
    public ResponseEntity<RegistrationResponse> registerSupplier(
            @Parameter(description = "Registration token from URL", example = "550e8400-e29b-41d4-a716-446655440000")
            @RequestParam("token") String token,
            @Parameter(description = "Bearer token for API authentication", example = "Bearer your-api-token")
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @Valid @RequestBody RegistrationRequest request) {

        if (authHeader == null) {
            throw new InvalidApiTokenException("Missing Authorization header");
        }

        apiTokenValidator.validateApiToken(authHeader);

        UUID registrationToken = UUID.fromString(token);
        RegistrationResponse response = registrationService.processRegistration(registrationToken, request);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    /**
     * Verify a registration token when loading the registration form.
     * Validates the token and returns the associated client name.
     *
     * @param token Registration token from the URL
     * @return TokenVerificationResponse with client name if token is valid
     */
    @Operation(
        summary = "Verify registration token",
        description = "Validates a registration token and returns the associated client name. Used when loading the registration form to verify the token before displaying the form."
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Token is valid and client name is returned"),
        @ApiResponse(
            responseCode = "404",
            description = "Invalid or expired registration token",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @GetMapping("/register/verify-token")
    public ResponseEntity<?> verifyToken(
            @Parameter(description = "Registration token from URL", example = "550e8400-e29b-41d4-a716-446655440000")
            @RequestParam("token") String token) {
        
        try {
            UUID registrationToken = UUID.fromString(token);
            TokenVerificationResponse response = registrationService.verifyToken(registrationToken);
            return ResponseEntity.status(HttpStatus.OK).body(response);
        } catch (RegistrationException e) {
            // Return 404 for invalid or expired tokens
            ApiErrorResponse errorResponse = new ApiErrorResponse();
            errorResponse.setStatus(HttpStatus.NOT_FOUND.value());
            errorResponse.setMessage(e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
        } catch (IllegalArgumentException e) {
            // Invalid UUID format
            ApiErrorResponse errorResponse = new ApiErrorResponse();
            errorResponse.setStatus(HttpStatus.NOT_FOUND.value());
            errorResponse.setMessage("Invalid token format");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
        }
    }
}
