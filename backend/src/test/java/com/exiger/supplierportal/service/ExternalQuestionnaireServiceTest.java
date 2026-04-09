package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.questionnaire.response.GetQuestionnaireResponse;
import com.exiger.supplierportal.enums.QuestionType;
import com.exiger.supplierportal.enums.QuestionnaireStatus;
import com.exiger.supplierportal.exception.QuestionnaireNotFoundException;
import com.exiger.supplierportal.model.Client;
import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.model.Questionnaire;
import com.exiger.supplierportal.model.QuestionnaireQuestion;
import com.exiger.supplierportal.model.QuestionnaireResponse;
import com.exiger.supplierportal.repository.QuestionnaireRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ExternalQuestionnaireServiceTest {

    @Mock
    private QuestionnaireRepository questionnaireRepository;

    private ExternalQuestionnaireService externalQuestionnaireService;

    @BeforeEach
    void setUp() {
        externalQuestionnaireService = new ExternalQuestionnaireService(
            questionnaireRepository,
            new ObjectMapper()
        );
    }

    @Test
    void getQuestionnaire_WithExternalId_ShouldMapQuestionsInDisplayOrder() {
        Questionnaire questionnaire = buildQuestionnaire();

        when(questionnaireRepository.findByExternalQuestionnaireId("exg-q-1001"))
            .thenReturn(Optional.of(questionnaire));

        GetQuestionnaireResponse response = externalQuestionnaireService.getQuestionnaire("exg-q-1001");

        assertThat(response.getId()).isEqualTo(93L);
        assertThat(response.getExternalQuestionnaireId()).isEqualTo("exg-q-1001");
        assertThat(response.getClientId()).isEqualTo("12");
        assertThat(response.getSupplierId()).isEqualTo("Pacnet");
        assertThat(response.getStatus()).isEqualTo(QuestionnaireStatus.IN_PROGRESS);
        assertThat(response.getQuestions()).hasSize(2);
        assertThat(response.getQuestions().get(0).getKey()).isEqualTo("legalEntityName");
        assertThat(response.getQuestions().get(0).getOptions()).isEmpty();
        assertThat(response.getQuestions().get(0).getUserResponse()).isEqualTo("Pacnet LLC");
        assertThat(response.getQuestions().get(1).getKey()).isEqualTo("securityControls");
        assertThat(response.getQuestions().get(1).getOptions()).containsExactly("MFA", "SSO", "Encryption");
        assertThat(response.getQuestions().get(1).getUserResponse()).isEqualTo(List.of("MFA", "Encryption"));
    }

    @Test
    void getQuestionnaire_WithNumericIdentifier_ShouldFallBackToInternalId() {
        Questionnaire questionnaire = buildQuestionnaire();

        when(questionnaireRepository.findByExternalQuestionnaireId("93"))
            .thenReturn(Optional.empty());
        when(questionnaireRepository.findById(93L))
            .thenReturn(Optional.of(questionnaire));

        GetQuestionnaireResponse response = externalQuestionnaireService.getQuestionnaire("93");

        assertThat(response.getExternalQuestionnaireId()).isEqualTo("exg-q-1001");
        verify(questionnaireRepository).findById(93L);
    }

    @Test
    void getQuestionnaire_WhenMissing_ShouldThrowNotFoundException() {
        when(questionnaireRepository.findByExternalQuestionnaireId("missing"))
            .thenReturn(Optional.empty());

        assertThatThrownBy(() -> externalQuestionnaireService.getQuestionnaire("missing"))
            .isInstanceOf(QuestionnaireNotFoundException.class)
            .hasMessage("Questionnaire not found for identifier missing");
    }

    private Questionnaire buildQuestionnaire() {
        Client client = new Client();
        client.setClientId("12");
        client.setClientName("Exiger Client");

        ClientSupplier clientSupplier = new ClientSupplier();
        clientSupplier.setId(44L);
        clientSupplier.setClient(client);
        clientSupplier.setSupplierId("Pacnet");

        Questionnaire questionnaire = new Questionnaire();
        questionnaire.setId(93L);
        questionnaire.setExternalQuestionnaireId("exg-q-1001");
        questionnaire.setClientSupplier(clientSupplier);
        questionnaire.setTaskId(101L);
        questionnaire.setTitle("Supplier Onboarding Questionnaire");
        questionnaire.setDescription("Please complete this questionnaire.");
        questionnaire.setStatus(QuestionnaireStatus.IN_PROGRESS);
        questionnaire.setDueAt(Instant.parse("2026-04-15T17:00:00Z"));

        QuestionnaireQuestion securityControls = new QuestionnaireQuestion();
        securityControls.setId(2L);
        securityControls.setQuestionnaire(questionnaire);
        securityControls.setQuestionKey("securityControls");
        securityControls.setLabel("Which controls are in place?");
        securityControls.setQuestionType(QuestionType.MULTI_SELECT);
        securityControls.setDisplayOrder(2);
        securityControls.setRequired(false);
        securityControls.setOptionsJson("[\"MFA\",\"SSO\",\"Encryption\"]");

        QuestionnaireResponse olderSecurityResponse = new QuestionnaireResponse();
        olderSecurityResponse.setId(10L);
        olderSecurityResponse.setQuestionnaire(questionnaire);
        olderSecurityResponse.setQuestion(securityControls);
        olderSecurityResponse.setAnswerJson("[\"MFA\"]");
        olderSecurityResponse.setAnsweredAt(Instant.parse("2026-04-10T09:00:00Z"));

        QuestionnaireResponse latestSecurityResponse = new QuestionnaireResponse();
        latestSecurityResponse.setId(11L);
        latestSecurityResponse.setQuestionnaire(questionnaire);
        latestSecurityResponse.setQuestion(securityControls);
        latestSecurityResponse.setAnswerJson("[\"MFA\",\"Encryption\"]");
        latestSecurityResponse.setAnsweredAt(Instant.parse("2026-04-11T09:00:00Z"));

        securityControls.setResponses(List.of(olderSecurityResponse, latestSecurityResponse));

        QuestionnaireQuestion legalEntityName = new QuestionnaireQuestion();
        legalEntityName.setId(1L);
        legalEntityName.setQuestionnaire(questionnaire);
        legalEntityName.setQuestionKey("legalEntityName");
        legalEntityName.setLabel("Legal entity name");
        legalEntityName.setQuestionType(QuestionType.SHORT_TEXT);
        legalEntityName.setDisplayOrder(1);
        legalEntityName.setRequired(true);

        QuestionnaireResponse legalEntityResponse = new QuestionnaireResponse();
        legalEntityResponse.setId(12L);
        legalEntityResponse.setQuestionnaire(questionnaire);
        legalEntityResponse.setQuestion(legalEntityName);
        legalEntityResponse.setAnswerText("Pacnet LLC");
        legalEntityResponse.setAnsweredAt(Instant.parse("2026-04-09T09:00:00Z"));

        legalEntityName.setResponses(List.of(legalEntityResponse));

        questionnaire.setQuestions(List.of(securityControls, legalEntityName));
        return questionnaire;
    }
}
