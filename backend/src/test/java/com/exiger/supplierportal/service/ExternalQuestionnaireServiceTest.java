package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.external.questionnaire.request.CreateQuestionnaireRequest;
import com.exiger.supplierportal.dto.external.questionnaire.request.QuestionDefinitionRequest;
import com.exiger.supplierportal.enums.QuestionType;
import com.exiger.supplierportal.enums.QuestionnaireStatus;
import com.exiger.supplierportal.model.Client;
import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.model.Questionnaire;
import com.exiger.supplierportal.model.QuestionnaireQuestion;
import com.exiger.supplierportal.repository.QuestionnaireQuestionRepository;
import com.exiger.supplierportal.repository.QuestionnaireRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ExternalQuestionnaireServiceTest {

    @Mock
    private QuestionnaireRepository questionnaireRepository;

    @Mock
    private QuestionnaireQuestionRepository questionnaireQuestionRepository;

    @InjectMocks
    private ExternalQuestionnaireService externalQuestionnaireService;

    private ClientSupplier clientSupplier;

    @BeforeEach
    void setUp() {
        Client client = new Client();
        client.setClientId("a1b2c3d4-e5f6-7890-abcd-ef1234567890");
        client.setClientName("Test Client");

        clientSupplier = new ClientSupplier();
        clientSupplier.setId(42L);
        clientSupplier.setClient(client);
        clientSupplier.setSupplierId("Pacnet");
    }

    @Test
    void create_persistsQuestionsInOrderAndAssignsExternalId() {
        CreateQuestionnaireRequest req = baseRequest();
        req.setExternalQuestionnaireId(null);

        when(questionnaireRepository.save(any(Questionnaire.class))).thenAnswer(inv -> {
            Questionnaire q = inv.getArgument(0);
            if (q.getId() == null) {
                q.setId(93L);
            }
            return q;
        });

        ExternalQuestionnaireService.CreateQuestionnaireOutcome outcome =
            externalQuestionnaireService.create(req, clientSupplier);

        assertThat(outcome.created()).isTrue();
        assertThat(outcome.response().getId()).isEqualTo(93L);
        assertThat(outcome.response().getExternalQuestionnaireId()).isEqualTo("exg-q-93");
        assertThat(outcome.response().getStatus()).isEqualTo(QuestionnaireStatus.SENT);
        assertThat(outcome.response().getClientId()).isEqualTo("a1b2c3d4-e5f6-7890-abcd-ef1234567890");
        assertThat(outcome.response().getSupplierId()).isEqualTo("Pacnet");
        assertThat(outcome.response().getTaskId()).isEqualTo(101L);

        ArgumentCaptor<QuestionnaireQuestion> rowCaptor = ArgumentCaptor.forClass(QuestionnaireQuestion.class);
        verify(questionnaireQuestionRepository, times(2)).save(rowCaptor.capture());
        List<QuestionnaireQuestion> rows = rowCaptor.getAllValues();
        assertThat(rows.get(0).getDisplayOrder()).isZero();
        assertThat(rows.get(0).getQuestionKey()).isEqualTo("legalEntityName");
        assertThat(rows.get(1).getDisplayOrder()).isEqualTo(1);
        assertThat(rows.get(1).getOptionsJson()).containsExactly("Software", "Services");
    }

    @Test
    void create_whenExternalIdExistsSameRelationship_returnsNotCreated() {
        CreateQuestionnaireRequest req = baseRequest();
        req.setExternalQuestionnaireId("exg-q-1001");

        Questionnaire existing = new Questionnaire();
        existing.setId(5L);
        existing.setExternalQuestionnaireId("exg-q-1001");
        existing.setClientSupplier(clientSupplier);
        existing.setTaskId(101L);
        existing.setTitle("Supplier Onboarding Questionnaire");
        existing.setStatus(QuestionnaireStatus.SENT);
        existing.setDueAt(Instant.parse("2026-04-15T17:00:00Z"));

        when(questionnaireRepository.findByExternalQuestionnaireIdAndDeletedFalse("exg-q-1001"))
            .thenReturn(Optional.of(existing));

        ExternalQuestionnaireService.CreateQuestionnaireOutcome outcome =
            externalQuestionnaireService.create(req, clientSupplier);

        assertThat(outcome.created()).isFalse();
        assertThat(outcome.response().getExternalQuestionnaireId()).isEqualTo("exg-q-1001");
        verify(questionnaireRepository, never()).save(any());
        verify(questionnaireQuestionRepository, never()).save(any());
    }

    @Test
    void create_duplicateQuestionKeys_throws() {
        CreateQuestionnaireRequest req = baseRequest();
        req.getQuestions().get(1).setKey("legalEntityName");

        assertThatThrownBy(() -> externalQuestionnaireService.create(req, clientSupplier))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("Duplicate question key");
    }

    @Test
    void create_selectWithoutOptions_throws() {
        CreateQuestionnaireRequest req = baseRequest();
        req.getQuestions().get(1).setOptions(null);

        assertThatThrownBy(() -> externalQuestionnaireService.create(req, clientSupplier))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("options are required");
    }

    @Test
    void create_textWithOptions_throws() {
        CreateQuestionnaireRequest req = baseRequest();
        req.getQuestions().get(0).setOptions(List.of("bad"));

        assertThatThrownBy(() -> externalQuestionnaireService.create(req, clientSupplier))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("options must be omitted");
    }

    private static CreateQuestionnaireRequest baseRequest() {
        CreateQuestionnaireRequest req = new CreateQuestionnaireRequest();
        req.setClientId("a1b2c3d4-e5f6-7890-abcd-ef1234567890");
        req.setSupplierId("Pacnet");
        req.setTaskId(101L);
        req.setTitle("Supplier Onboarding Questionnaire");
        req.setDescription("Please complete this questionnaire.");
        req.setDueAt(Instant.parse("2026-04-15T17:00:00Z"));

        QuestionDefinitionRequest q1 = new QuestionDefinitionRequest();
        q1.setKey("legalEntityName");
        q1.setLabel("Legal entity name");
        q1.setType(QuestionType.SHORT_TEXT);
        q1.setRequired(true);

        QuestionDefinitionRequest q2 = new QuestionDefinitionRequest();
        q2.setKey("engagementModel");
        q2.setLabel("Primary engagement model");
        q2.setType(QuestionType.SINGLE_SELECT);
        q2.setRequired(true);
        q2.setOptions(List.of("Software", "Services"));

        req.setQuestions(List.of(q1, q2));
        return req;
    }
}
