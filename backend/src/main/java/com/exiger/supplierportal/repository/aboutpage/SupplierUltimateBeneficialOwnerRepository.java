package com.exiger.supplierportal.repository.aboutpage;

import com.exiger.supplierportal.model.aboutpage.SupplierUltimateBeneficialOwner;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SupplierUltimateBeneficialOwnerRepository extends JpaRepository<SupplierUltimateBeneficialOwner, Long> {

    void deleteByLegalIdentity_Id(Long legalIdentityId);
}
