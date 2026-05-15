package com.exiger.supplierportal.dto.external.questionnaire.request;

import com.exiger.supplierportal.enums.QuestionType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Schema(description = "One question in a questionnaire definition")
@Data
public class QuestionDefinitionRequest {

    @NotBlank
    @Schema(example = "legalEntityName")
    private String key;

    @NotBlank
    @Schema(example = "Legal entity name")
    private String label;

    @NotNull
    @Schema(example = "SHORT_TEXT")
    private QuestionType type;

    @NotNull
    @Schema(example = "true")
    private Boolean required;

    @Schema(description = "Required for SINGLE_SELECT, MULTI_SELECT, DROPDOWN; omit or empty for other types")
    private List<String> options;
}
