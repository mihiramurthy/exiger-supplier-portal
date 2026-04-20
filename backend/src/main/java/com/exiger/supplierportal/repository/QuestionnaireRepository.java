package com.exiger.supplierportal.repository;

import com.exiger.supplierportal.enums.QuestionnaireStatus;
import com.exiger.supplierportal.model.Questionnaire;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuestionnaireRepository extends JpaRepository<Questionnaire, Long> {

    Optional<Questionnaire> findByExternalQuestionnaireIdAndDeletedFalse(String externalQuestionnaireId);

        @Query("""
                        SELECT q
                        FROM Questionnaire q
                        WHERE (:includeArchived = true OR q.deleted = false)
                            AND (:supplierId IS NULL OR q.clientSupplier.supplierId = :supplierId)
                            AND (:status IS NULL OR q.status = :status)
                               AND (
                                            :search IS NULL
                                           OR q.title LIKE CONCAT('%', CAST(:search AS String), '%')
                                )
                        ORDER BY q.createdAt DESC
                        """)
        List<Questionnaire> findForInternalTasks(
                        @Param("includeArchived") boolean includeArchived,
                        @Param("supplierId") String supplierId,
                        @Param("status") QuestionnaireStatus status,
                        @Param("search") String search
        );

        @Query("""
                        SELECT q
                        FROM Questionnaire q
                        WHERE (q.taskId = :taskId OR q.id = :taskId)
                            AND (:includeArchived = true OR q.deleted = false)
                        ORDER BY q.createdAt DESC
                        """)
        List<Questionnaire> findForInternalTaskById(
                        @Param("taskId") Long taskId,
                        @Param("includeArchived") boolean includeArchived
        );
}