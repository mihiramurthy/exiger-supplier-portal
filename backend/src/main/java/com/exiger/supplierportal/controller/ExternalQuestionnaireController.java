package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.config.ApiTokenValidator;
import com.exiger.supplierportal.dto.clientsupplier.response.ApiErrorResponse;
import com.exiger.supplierportal.dto.external.questionnaire.request.CreateQuestionnaireRequest;
import com.exiger.supplierportal.dto.external.questionnaire.response.CreateQuestionnaireResponse;
import com.exiger.supplierportal.exception.InvalidApiTokenException;
import com.exiger.supplierportal.exception.RelationshipNotFoundException;
import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.repository.ClientSupplierRepository;
import com.exiger.supplierportal.service.ExternalQuestionnaireService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * External questionnaire API (Bearer API token). Used by Exiger in phase 1.
 */
@Tag(name = "External Questionnaires", description = "Exiger external API — questionnaires")
@RestController
@RequestMapping("/api/external/questionnaires")
@RequiredArgsConstructor
public class ExternalQuestionnaireController {

    private final ApiTokenValidator apiTokenValidator;
    private final ClientSupplierRepository clientSupplierRepository;
    private final ExternalQuestionnaireService externalQuestionnaireService;

    @Operation(
        summary = "Create a questionnaire",
        description = "Creates a questionnaire for a client–supplier relationship. "
            + "Requires Authorization: Bearer plus the configured API token. "
            + "Optional externalQuestionnaireId makes repeated creates idempotent (returns 200 with the existing row)."
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Created"),
        @ApiResponse(responseCode = "200", description = "Already existed (same externalQuestionnaireId and relationship)"),
        @ApiResponse(
            responseCode = "401",
            description = "Invalid or missing API token",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class))),
        @ApiResponse(
            responseCode = "404",
            description = "Client–supplier relationship not found",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class))),
        @ApiResponse(
            responseCode = "400",
            description = "Invalid request",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @PostMapping
    public ResponseEntity<CreateQuestionnaireResponse> createQuestionnaire(
            @Valid @RequestBody CreateQuestionnaireRequest request,
            @RequestHeader(value = "Authorization", required = false)
            @Parameter(description = "Bearer token for API authentication", example = "Bearer your-api-token")
            String authHeader) {

        if (authHeader == null) {
            throw new InvalidApiTokenException("Missing Authorization header");
        }
        apiTokenValidator.validateApiToken(authHeader);

        String clientId = request.getClientId() != null ? request.getClientId().trim() : "";
        ClientSupplier clientSupplier = clientSupplierRepository
            .findByClient_ClientIdAndSupplierId(clientId, request.getSupplierId().trim())
            .orElseThrow(() -> new RelationshipNotFoundException(clientId, request.getSupplierId()));

        ExternalQuestionnaireService.CreateQuestionnaireOutcome outcome =
            externalQuestionnaireService.create(request, clientSupplier);

        HttpStatus status = outcome.created() ? HttpStatus.CREATED : HttpStatus.OK;
        return ResponseEntity.status(status).body(outcome.response());
    }
}
