package com.exiger.supplierportal.repository.aboutpage;

import com.exiger.supplierportal.model.aboutpage.SupplierAboutPageProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SupplierAboutPageProfileRepository extends JpaRepository<SupplierAboutPageProfile, Long> {

    @Query("""
            SELECT DISTINCT p FROM SupplierAboutPageProfile p
            LEFT JOIN FETCH p.legalIdentity li
            LEFT JOIN FETCH li.ultimateBeneficialOwners
            LEFT JOIN FETCH p.serviceProductClassification
            LEFT JOIN FETCH p.capabilities
            LEFT JOIN FETCH p.corporateStructureEntries
            LEFT JOIN FETCH p.technicalDepths
            LEFT JOIN FETCH p.criticalityFactors
            LEFT JOIN FETCH p.domainWeightedScores
            LEFT JOIN FETCH p.riskAssessments
            LEFT JOIN FETCH p.inherentResidualRisks
            LEFT JOIN FETCH p.operationalResilienceControls
            LEFT JOIN FETCH p.fourthPartyExposures
            LEFT JOIN FETCH p.monitoringFramework
            LEFT JOIN FETCH p.mitigationPlanItems
            WHERE p.clientSupplier.client.clientId = :clientId
              AND p.supplierId = :supplierId
            """)
    Optional<SupplierAboutPageProfile> findByClientIdAndSupplierId(
            @Param("clientId") String clientId,
            @Param("supplierId") String supplierId);
}
