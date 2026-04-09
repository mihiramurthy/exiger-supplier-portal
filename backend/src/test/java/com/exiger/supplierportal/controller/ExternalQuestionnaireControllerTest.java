package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.questionnaire.response.GetQuestionnaireResponse;
import com.exiger.supplierportal.dto.questionnaire.response.QuestionDefinitionDto;
import com.exiger.supplierportal.enums.QuestionType;
import com.exiger.supplierportal.enums.QuestionnaireStatus;
import com.exiger.supplierportal.exception.QuestionnaireNotFoundException;
import com.exiger.supplierportal.service.ExternalQuestionnaireService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = { "api.token=test-token-123" })
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ExternalQuestionnaireControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ExternalQuestionnaireService externalQuestionnaireService;

    @Test
    void getQuestionnaire_WithValidRequest_ShouldReturnDocumentedShape() throws Exception {
        GetQuestionnaireResponse response = new GetQuestionnaireResponse();
        response.setId(93L);
        response.setExternalQuestionnaireId("exg-q-1001");
        response.setClientId("12");
        response.setSupplierId("Pacnet");
        response.setTaskId(101L);
        response.setTitle("Supplier Onboarding Questionnaire");
        response.setDescription("Please complete this questionnaire.");
        response.setStatus(QuestionnaireStatus.IN_PROGRESS);
        response.setDueAt(Instant.parse("2026-04-15T17:00:00Z"));

        QuestionDefinitionDto legalEntityName = new QuestionDefinitionDto();
        legalEntityName.setKey("legalEntityName");
        legalEntityName.setLabel("Legal entity name");
        legalEntityName.setType(QuestionType.SHORT_TEXT);
        legalEntityName.setRequired(true);
        legalEntityName.setOptions(List.of());
        legalEntityName.setUserResponse("Pacnet LLC");

        QuestionDefinitionDto engagementModel = new QuestionDefinitionDto();
        engagementModel.setKey("engagementModel");
        engagementModel.setLabel("Primary engagement model");
        engagementModel.setType(QuestionType.SINGLE_SELECT);
        engagementModel.setRequired(true);
        engagementModel.setOptions(List.of("Software", "Services", "Hybrid"));

        response.setQuestions(List.of(legalEntityName, engagementModel));

        when(externalQuestionnaireService.getQuestionnaire("exg-q-1001"))
            .thenReturn(response);

        mockMvc.perform(get("/api/external/questionnaires/exg-q-1001")
                .header("Authorization", "Bearer test-token-123"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(93))
            .andExpect(jsonPath("$.externalQuestionnaireId").value("exg-q-1001"))
            .andExpect(jsonPath("$.clientId").value("12"))
            .andExpect(jsonPath("$.supplierId").value("Pacnet"))
            .andExpect(jsonPath("$.taskId").value(101))
            .andExpect(jsonPath("$.status").value("IN_PROGRESS"))
            .andExpect(jsonPath("$.submittedAt").isEmpty())
            .andExpect(jsonPath("$.questions[0].key").value("legalEntityName"))
            .andExpect(jsonPath("$.questions[0].options").isArray())
            .andExpect(jsonPath("$.questions[0].options").isEmpty())
            .andExpect(jsonPath("$.questions[0].user_response").value("Pacnet LLC"))
            .andExpect(jsonPath("$.questions[1].key").value("engagementModel"))
            .andExpect(jsonPath("$.questions[1].options[0]").value("Software"))
            .andExpect(jsonPath("$.questions[1].user_response").doesNotExist());
    }

    @Test
    void getQuestionnaire_WithMissingAuthHeader_ShouldReturnUnauthorized() throws Exception {
        mockMvc.perform(get("/api/external/questionnaires/exg-q-1001"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.message").value("Missing Authorization header"));
    }

    @Test
    void getQuestionnaire_WithInvalidToken_ShouldReturnUnauthorized() throws Exception {
        mockMvc.perform(get("/api/external/questionnaires/exg-q-1001")
                .header("Authorization", "Bearer invalid-token"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.message").value("Invalid API token"));
    }

    @Test
    void getQuestionnaire_WithUnknownQuestionnaire_ShouldReturnNotFound() throws Exception {
        when(externalQuestionnaireService.getQuestionnaire("missing-questionnaire"))
            .thenThrow(new QuestionnaireNotFoundException("missing-questionnaire"));

        mockMvc.perform(get("/api/external/questionnaires/missing-questionnaire")
                .header("Authorization", "Bearer test-token-123"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.message").value("Questionnaire not found for identifier missing-questionnaire"));
    }
}
