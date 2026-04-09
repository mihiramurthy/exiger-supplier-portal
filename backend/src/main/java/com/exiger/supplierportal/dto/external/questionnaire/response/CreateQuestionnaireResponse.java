package com.exiger.supplierportal.dto.external.questionnaire.response;

import com.exiger.supplierportal.enums.QuestionnaireStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.time.Instant;

@Schema(description = "Created questionnaire summary (Exiger external API)")
@Data
public class CreateQuestionnaireResponse {

    private Long id;

    private String externalQuestionnaireId;

    @Schema(description = "Portal client id (string)")
    private String clientId;

    private String supplierId;

    private Long taskId;

    private String title;

    private QuestionnaireStatus status;

    private Instant dueAt;
}
