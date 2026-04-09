package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.config.ApiTokenValidator;
import com.exiger.supplierportal.dto.clientsupplier.response.ApiErrorResponse;
import com.exiger.supplierportal.dto.questionnaire.response.GetQuestionnaireResponse;
import com.exiger.supplierportal.exception.InvalidApiTokenException;
import com.exiger.supplierportal.service.ExternalQuestionnaireService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * External API endpoints for phase-1 questionnaire access.
 */
@Tag(name = "External Questionnaires", description = "Exiger-facing questionnaire endpoints")
@RestController
@RequestMapping("/api/external/questionnaires")
@Validated
@RequiredArgsConstructor
public class ExternalQuestionnaireController {

    private final ExternalQuestionnaireService externalQuestionnaireService;
    private final ApiTokenValidator apiTokenValidator;

    @Operation(
        summary = "Get a questionnaire created through the external API",
        description = "Returns the questionnaire header, ordered questions, and latest recorded answers for the provided questionnaire identifier."
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Questionnaire retrieved successfully"),
        @ApiResponse(
            responseCode = "401",
            description = "Invalid or missing API token",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class))),
        @ApiResponse(
            responseCode = "404",
            description = "Questionnaire not found",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @GetMapping("/{questionnaireId}")
    public ResponseEntity<GetQuestionnaireResponse> getQuestionnaire(
            @Parameter(description = "Questionnaire identifier supplied by Exiger or the internal questionnaire id", example = "exg-q-1001")
            @PathVariable @NotBlank String questionnaireId,
            @Parameter(description = "Bearer token for API authentication", example = "Bearer your-api-token")
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (authHeader == null) {
            throw new InvalidApiTokenException("Missing Authorization header");
        }

        apiTokenValidator.validateApiToken(authHeader);

        return ResponseEntity.ok(externalQuestionnaireService.getQuestionnaire(questionnaireId));
    }
}
