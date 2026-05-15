package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.external.questionnaire.request.CreateQuestionnaireRequest;
import com.exiger.supplierportal.dto.external.questionnaire.request.QuestionDefinitionRequest;
import com.exiger.supplierportal.dto.external.questionnaire.response.CreateQuestionnaireResponse;
import com.exiger.supplierportal.enums.QuestionType;
import com.exiger.supplierportal.enums.QuestionnaireStatus;
import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.model.Questionnaire;
import com.exiger.supplierportal.model.QuestionnaireQuestion;
import com.exiger.supplierportal.repository.QuestionnaireQuestionRepository;
import com.exiger.supplierportal.repository.QuestionnaireRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@Transactional
@RequiredArgsConstructor
public class ExternalQuestionnaireService {

    private static final String AUDIT_ACTOR = "external-api";

    private final QuestionnaireRepository questionnaireRepository;
    private final QuestionnaireQuestionRepository questionnaireQuestionRepository;

    /**
     * @param created true if a new questionnaire row was inserted; false when returning an idempotent match
     */
    public record CreateQuestionnaireOutcome(boolean created, CreateQuestionnaireResponse response) {}

    public CreateQuestionnaireOutcome create(CreateQuestionnaireRequest request, ClientSupplier clientSupplier) {
        validateQuestionDefinitions(request.getQuestions());

        String requestedExternalId = request.getExternalQuestionnaireId() != null
            ? request.getExternalQuestionnaireId().trim()
            : null;
        if (requestedExternalId != null && !requestedExternalId.isEmpty()) {
            Optional<Questionnaire> existing = questionnaireRepository
                .findByExternalQuestionnaireIdAndDeletedFalse(requestedExternalId);
            if (existing.isPresent()) {
                Questionnaire q = existing.get();
                assertSameRelationship(q, clientSupplier);
                return new CreateQuestionnaireOutcome(false, toResponse(q));
            }
        }

        Questionnaire entity = new Questionnaire();
        entity.setClientSupplier(clientSupplier);
        entity.setTaskId(request.getTaskId());
        entity.setTitle(request.getTitle().trim());
        entity.setDescription(request.getDescription());
        entity.setStatus(QuestionnaireStatus.SENT);
        entity.setDueAt(request.getDueAt());
        entity.setCreatedBy(AUDIT_ACTOR);
        entity.setUpdatedBy(AUDIT_ACTOR);
        if (requestedExternalId != null && !requestedExternalId.isEmpty()) {
            entity.setExternalQuestionnaireId(requestedExternalId);
        }

        Questionnaire saved = questionnaireRepository.save(entity);

        if (saved.getExternalQuestionnaireId() == null || saved.getExternalQuestionnaireId().isBlank()) {
            saved.setExternalQuestionnaireId("exg-q-" + saved.getId());
            saved = questionnaireRepository.save(saved);
        }

        int displayOrder = 0;
        for (QuestionDefinitionRequest def : request.getQuestions()) {
            QuestionnaireQuestion row = new QuestionnaireQuestion();
            row.setQuestionnaire(saved);
            row.setQuestionKey(def.getKey().trim());
            row.setLabel(def.getLabel().trim());
            row.setQuestionType(def.getType());
            row.setDisplayOrder(displayOrder++);
            row.setRequired(Boolean.TRUE.equals(def.getRequired()));
            row.setOptionsJson(resolveOptionsJson(def));
            questionnaireQuestionRepository.save(row);
        }

        return new CreateQuestionnaireOutcome(true, toResponse(saved));
    }

    private void assertSameRelationship(Questionnaire existing, ClientSupplier expected) {
        if (!existing.getClientSupplier().getId().equals(expected.getId())) {
            throw new IllegalArgumentException("externalQuestionnaireId is already in use");
        }
    }

    private static void validateQuestionDefinitions(List<QuestionDefinitionRequest> questions) {
        Set<String> keys = new HashSet<>();
        for (QuestionDefinitionRequest q : questions) {
            String key = q.getKey() != null ? q.getKey().trim() : "";
            if (key.isEmpty()) {
                throw new IllegalArgumentException("Question key is required");
            }
            if (!keys.add(key)) {
                throw new IllegalArgumentException("Duplicate question key: " + key);
            }
            QuestionType type = q.getType();
            List<String> options = q.getOptions();
            boolean hasOptions = options != null && !options.isEmpty();
            switch (type) {
                case SINGLE_SELECT, MULTI_SELECT, DROPDOWN -> {
                    if (!hasOptions) {
                        throw new IllegalArgumentException("options are required for type " + type);
                    }
                }
                case SHORT_TEXT, PARAGRAPH, DATE_TIME -> {
                    if (hasOptions) {
                        throw new IllegalArgumentException("options must be omitted for type " + type);
                    }
                }
            }
        }
    }

    private static List<String> resolveOptionsJson(QuestionDefinitionRequest def) {
        return switch (def.getType()) {
            case SINGLE_SELECT, MULTI_SELECT, DROPDOWN -> def.getOptions();
            case SHORT_TEXT, PARAGRAPH, DATE_TIME -> null;
        };
    }

    private CreateQuestionnaireResponse toResponse(Questionnaire q) {
        CreateQuestionnaireResponse r = new CreateQuestionnaireResponse();
        r.setId(q.getId());
        r.setExternalQuestionnaireId(q.getExternalQuestionnaireId());
        r.setClientId(q.getClientSupplier().getClient().getClientId());
        r.setSupplierId(q.getClientSupplier().getSupplierId());
        r.setTaskId(q.getTaskId());
        r.setTitle(q.getTitle());
        r.setStatus(q.getStatus());
        r.setDueAt(q.getDueAt());
        return r;
    }
}
