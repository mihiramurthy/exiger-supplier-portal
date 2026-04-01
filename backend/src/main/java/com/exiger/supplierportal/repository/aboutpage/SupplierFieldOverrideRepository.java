package com.exiger.supplierportal.repository.aboutpage;

import com.exiger.supplierportal.model.aboutpage.SupplierFieldOverride;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SupplierFieldOverrideRepository extends JpaRepository<SupplierFieldOverride, Long> {
    Optional<SupplierFieldOverride> findByEntityTypeAndEntityIdAndFieldName(
            String entityType, Long entityId, String fieldName);
}
