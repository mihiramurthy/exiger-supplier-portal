package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.questionnaire.response.GetQuestionnaireResponse;
import com.exiger.supplierportal.dto.questionnaire.response.QuestionDefinitionDto;
import com.exiger.supplierportal.exception.QuestionnaireNotFoundException;
import com.exiger.supplierportal.model.Questionnaire;
import com.exiger.supplierportal.model.QuestionnaireQuestion;
import com.exiger.supplierportal.model.QuestionnaireResponse;
import com.exiger.supplierportal.repository.QuestionnaireRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

/**
 * Service for Exiger-facing questionnaire retrieval operations.
 */
@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class ExternalQuestionnaireService {

    private static final TypeReference<List<String>> STRING_LIST_TYPE = new TypeReference<>() { };

    private final QuestionnaireRepository questionnaireRepository;
    private final ObjectMapper objectMapper;

    public GetQuestionnaireResponse getQuestionnaire(String questionnaireIdentifier) {
        Questionnaire questionnaire = questionnaireRepository.findByExternalQuestionnaireId(questionnaireIdentifier)
            .or(() -> tryFindByInternalId(questionnaireIdentifier))
            .orElseThrow(() -> new QuestionnaireNotFoundException(questionnaireIdentifier));

        return toResponse(questionnaire);
    }

    private java.util.Optional<Questionnaire> tryFindByInternalId(String questionnaireIdentifier) {
        try {
            return questionnaireRepository.findById(Long.parseLong(questionnaireIdentifier));
        } catch (NumberFormatException ex) {
            return java.util.Optional.empty();
        }
    }

    private GetQuestionnaireResponse toResponse(Questionnaire questionnaire) {
        GetQuestionnaireResponse response = new GetQuestionnaireResponse();
        response.setId(questionnaire.getId());
        response.setExternalQuestionnaireId(questionnaire.getExternalQuestionnaireId());
        response.setClientId(questionnaire.getClientSupplier().getClient().getClientId());
        response.setSupplierId(questionnaire.getClientSupplier().getSupplierId());
        response.setTaskId(questionnaire.getTaskId());
        response.setTitle(questionnaire.getTitle());
        response.setDescription(questionnaire.getDescription());
        response.setStatus(questionnaire.getStatus());
        response.setDueAt(questionnaire.getDueAt());
        response.setSubmittedAt(questionnaire.getSubmittedAt());
        response.setQuestions(questionnaire.getQuestions().stream()
            .sorted(Comparator.comparingInt(QuestionnaireQuestion::getDisplayOrder))
            .map(this::toQuestionDefinition)
            .toList());
        return response;
    }

    private QuestionDefinitionDto toQuestionDefinition(QuestionnaireQuestion question) {
        QuestionDefinitionDto dto = new QuestionDefinitionDto();
        dto.setKey(question.getQuestionKey());
        dto.setLabel(question.getLabel());
        dto.setType(question.getQuestionType());
        dto.setRequired(question.isRequired());
        dto.setOptions(parseOptions(question.getOptionsJson()));
        dto.setUserResponse(resolveLatestResponse(question));
        return dto;
    }

    private Object resolveLatestResponse(QuestionnaireQuestion question) {
        return question.getResponses().stream()
            .max(Comparator
                .comparing(QuestionnaireResponse::getAnsweredAt, Comparator.nullsLast(Comparator.naturalOrder()))
                .thenComparing(QuestionnaireResponse::getId, Comparator.nullsLast(Comparator.naturalOrder())))
            .map(this::toAnswerPayload)
            .orElse(null);
    }

    private Object toAnswerPayload(QuestionnaireResponse response) {
        if (response.getAnswerJson() != null && !response.getAnswerJson().isBlank()) {
            try {
                return objectMapper.readValue(response.getAnswerJson(), Object.class);
            } catch (JsonProcessingException ex) {
                throw new IllegalStateException("Unable to parse questionnaire answer_json for response " + response.getId(), ex);
            }
        }

        return response.getAnswerText();
    }

    private List<String> parseOptions(String optionsJson) {
        if (optionsJson == null || optionsJson.isBlank()) {
            return List.of();
        }

        try {
            return objectMapper.readValue(optionsJson, STRING_LIST_TYPE);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Unable to parse questionnaire options_json", ex);
        }
    }
}
