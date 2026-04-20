package com.exiger.supplierportal.repository.aboutpage;

import com.exiger.supplierportal.model.aboutpage.SupplierLegalIdentity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SupplierLegalIdentityRepository extends JpaRepository<SupplierLegalIdentity, Long> {

    Optional<SupplierLegalIdentity> findByProfile_Id(Long profileId);
}
