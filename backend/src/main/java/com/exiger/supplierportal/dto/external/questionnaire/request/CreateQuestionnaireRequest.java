package com.exiger.supplierportal.dto.external.questionnaire.request;

import com.exiger.supplierportal.dto.external.questionnaire.serialization.ClientIdJsonDeserializer;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.Instant;
import java.util.List;

@Schema(description = "Create questionnaire request (Exiger external API)")
@Data
public class CreateQuestionnaireRequest {

    @NotBlank
    @JsonDeserialize(using = ClientIdJsonDeserializer.class)
    @Schema(example = "12", description = "Client identifier (string or number in JSON)")
    private String clientId;

    @NotBlank
    @Schema(example = "Pacnet")
    private String supplierId;

    @Schema(description = "Optional Exiger task id")
    private Long taskId;

    @NotBlank
    @Schema(example = "Supplier Onboarding Questionnaire")
    private String title;

    @Schema(example = "Please complete this questionnaire.")
    private String description;

    @Schema(example = "2026-04-15T17:00:00Z")
    private Instant dueAt;

    @Schema(description = "When set, duplicate POSTs with the same id return the existing questionnaire (idempotent)")
    private String externalQuestionnaireId;

    @NotNull
    @Valid
    private List<QuestionDefinitionRequest> questions;
}
