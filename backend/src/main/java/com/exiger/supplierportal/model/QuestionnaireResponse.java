package com.exiger.supplierportal.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;

import java.time.Instant;

/**
 * Stores supplier responses for questionnaire questions.
 */
@Entity
@Data
@Table(name = "questionnaire_response")
public class QuestionnaireResponse {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "questionnaire_id", nullable = false)
    private Questionnaire questionnaire;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "question_id", nullable = false)
    private QuestionnaireQuestion question;

    @Column(name = "respondent_user_id")
    private String respondentUserId;

    @Lob
    @Column(name = "answer_text")
    private String answerText;

    @Lob
    @Column(name = "answer_json")
    private String answerJson;

    @Column(name = "answered_at")
    private Instant answeredAt;
}
