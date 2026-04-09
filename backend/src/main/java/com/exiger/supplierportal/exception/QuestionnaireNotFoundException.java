package com.exiger.supplierportal.exception;

/**
 * Thrown when a questionnaire cannot be found for an external request.
 */
public class QuestionnaireNotFoundException extends RuntimeException {
    public QuestionnaireNotFoundException(String questionnaireIdentifier) {
        super("Questionnaire not found for identifier " + questionnaireIdentifier);
    }
}
