package com.exiger.supplierportal.repository;

import com.exiger.supplierportal.model.TaskEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TaskEventRepository extends JpaRepository<TaskEvent, Long> {
}
