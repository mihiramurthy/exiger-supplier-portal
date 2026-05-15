package com.exiger.supplierportal.repository;

import com.exiger.supplierportal.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    Optional<Task> findByQuestionnaireId(Long questionnaireId);

    List<Task> findByQuestionnaireIdIn(Collection<Long> questionnaireIds);
}
