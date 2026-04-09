package com.exiger.supplierportal.dto.questionnaire.response;

import com.exiger.supplierportal.enums.QuestionnaireStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Response payload for retrieving an externally managed questionnaire.
 */
@Schema(description = "Questionnaire response returned to Exiger")
@Data
public class GetQuestionnaireResponse {
    @Schema(description = "Internal database identifier", example = "93")
    private Long id;

    @Schema(description = "Exiger-provided questionnaire identifier", example = "exg-q-1001")
    private String externalQuestionnaireId;

    @Schema(description = "Client identifier tied to the questionnaire", example = "12")
    private String clientId;

    @Schema(description = "Supplier identifier tied to the questionnaire", example = "Pacnet")
    private String supplierId;

    @Schema(description = "Task identifier, if one was associated", example = "101")
    private Long taskId;

    @Schema(description = "Questionnaire title", example = "Supplier Onboarding Questionnaire")
    private String title;

    @Schema(description = "Questionnaire description", example = "Please complete this questionnaire.")
    private String description;

    @Schema(description = "Current questionnaire status", example = "IN_PROGRESS")
    private QuestionnaireStatus status;

    @Schema(description = "Due date for the questionnaire", example = "2026-04-15T17:00:00Z")
    private Instant dueAt;

    @Schema(description = "Submission date, if submitted", nullable = true, example = "2026-04-12T10:45:00Z")
    private Instant submittedAt;

    @Schema(description = "Questions in display order")
    private List<QuestionDefinitionDto> questions = new ArrayList<>();
}
