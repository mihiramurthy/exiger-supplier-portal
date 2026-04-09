package com.exiger.supplierportal.repository;

import com.exiger.supplierportal.model.Questionnaire;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface QuestionnaireRepository extends JpaRepository<Questionnaire, Long> {

    Optional<Questionnaire> findByExternalQuestionnaireIdAndDeletedFalse(String externalQuestionnaireId);
}
