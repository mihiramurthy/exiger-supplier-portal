package com.exiger.supplierportal.dto.questionnaire.response;

import com.exiger.supplierportal.enums.QuestionType;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

/**
 * External representation of a questionnaire question.
 */
@Data
public class QuestionDefinitionDto {
    @Schema(description = "Unique key for the question", example = "legalEntityName")
    private String key;

    @Schema(description = "Prompt shown to the supplier", example = "Legal entity name")
    private String label;

    @Schema(description = "Supported answer type", example = "SHORT_TEXT")
    private QuestionType type;

    @Schema(description = "Whether the supplier must answer the question", example = "true")
    private boolean required;

    @Schema(description = "Allowed options for option-based questions")
    private List<String> options = new ArrayList<>();

    @JsonProperty("user_response")
    @JsonInclude(JsonInclude.Include.NON_NULL)
    @Schema(description = "Latest recorded response for the question")
    private Object userResponse;
}
