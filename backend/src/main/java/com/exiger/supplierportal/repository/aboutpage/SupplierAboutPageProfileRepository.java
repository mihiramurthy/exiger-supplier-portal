package com.exiger.supplierportal.repository.aboutpage;

import com.exiger.supplierportal.model.aboutpage.SupplierAboutPageProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SupplierAboutPageProfileRepository extends JpaRepository<SupplierAboutPageProfile, Long> {
    Optional<SupplierAboutPageProfile> findByClientSupplierId(Long clientSupplierId);
}
