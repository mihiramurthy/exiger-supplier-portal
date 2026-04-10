package com.exiger.supplierportal.service.aboutpage;

import com.exiger.supplierportal.dto.aboutpage.llm.SupplierAboutPageLlmResult;
import com.exiger.supplierportal.dto.aboutpage.llm.SupplierLegalIdentityLlmDto;
import com.exiger.supplierportal.dto.aboutpage.llm.SupplierUltimateBeneficialOwnerLlmDto;
import com.exiger.supplierportal.model.aboutpage.SupplierAboutPageProfile;
import com.exiger.supplierportal.model.aboutpage.SupplierLegalIdentity;
import com.exiger.supplierportal.model.aboutpage.SupplierUltimateBeneficialOwner;
import com.exiger.supplierportal.repository.aboutpage.SupplierAboutPageProfileRepository;
import com.exiger.supplierportal.repository.aboutpage.SupplierLegalIdentityRepository;
import com.exiger.supplierportal.repository.aboutpage.SupplierUltimateBeneficialOwnerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

/**
 * Persists root {@link SupplierAboutPageProfile}, {@link SupplierLegalIdentity}, and UBO rows from LLM output.
 */
@Service
public class SupplierAboutPageProfilePersistenceService {

    private final SupplierAboutPageProfileRepository profileRepository;
    private final SupplierLegalIdentityRepository legalIdentityRepository;
    private final SupplierUltimateBeneficialOwnerRepository uboRepository;

    public SupplierAboutPageProfilePersistenceService(
            SupplierAboutPageProfileRepository profileRepository,
            SupplierLegalIdentityRepository legalIdentityRepository,
            SupplierUltimateBeneficialOwnerRepository uboRepository) {
        this.profileRepository = profileRepository;
        this.legalIdentityRepository = legalIdentityRepository;
        this.uboRepository = uboRepository;
    }

    @Transactional
    public void saveFromLlmResult(String supplierId, SupplierAboutPageLlmResult profile) {
        if (supplierId == null || supplierId.isBlank() || profile == null) {
            return;
        }

        Instant now = Instant.now();
        SupplierAboutPageProfile entity = profileRepository.findBySupplierId(supplierId).orElseGet(SupplierAboutPageProfile::new);
        if (entity.getId() == null) {
            entity.setSupplierId(supplierId);
            entity.setCreatedAt(now);
        }
        entity.setTemplateVersion(emptyToNull(profile.getTemplateVersion()));
        entity.setOverallCriticalityTier(emptyToNull(profile.getOverallCriticalityTier()));
        entity.setCompositeRiskScore(profile.getCompositeRiskScore());
        entity.setOverallSupplierRiskTier(emptyToNull(profile.getOverallSupplierRiskTier()));
        entity.setRecommendedAction(emptyToNull(profile.getRecommendedAction()));
        entity.setExecutiveSummary(emptyToNull(profile.getExecutiveSummary()));
        entity.setUpdatedAt(now);
        entity = profileRepository.save(entity);

        SupplierLegalIdentityLlmDto liDto = profile.getLegalIdentity();
        if (liDto == null) {
            return;
        }

        SupplierLegalIdentity legal = legalIdentityRepository.findByProfile_Id(entity.getId()).orElseGet(SupplierLegalIdentity::new);
        legal.setProfile(entity);
        legal.setLegalName(emptyToNull(liDto.getLegalName()));
        legal.setDbaNames(emptyToNull(liDto.getDbaNames()));
        legal.setRegistrationNumbers(emptyToNull(liDto.getRegistrationNumbers()));
        legal.setDunsUei(emptyToNull(liDto.getDunsUei()));
        legal.setTaxId(emptyToNull(liDto.getTaxId()));
        legal.setCountryOfIncorporation(emptyToNull(liDto.getCountryOfIncorporation()));
        legal.setYearEstablished(liDto.getYearEstablished());
        legal.setOwnershipType(emptyToNull(liDto.getOwnershipType()));
        legal.setParentCompany(emptyToNull(liDto.getParentCompany()));
        legal.setSanctionsScreeningStatus(emptyToNull(liDto.getSanctionsScreeningStatus()));
        legal.setAdverseMediaScreeningStatus(emptyToNull(liDto.getAdverseMediaScreeningStatus()));
        legal = legalIdentityRepository.save(legal);

        uboRepository.deleteByLegalIdentity_Id(legal.getId());
        List<SupplierUltimateBeneficialOwnerLlmDto> ubos = liDto.getUltimateBeneficialOwners();
        if (ubos != null) {
            for (SupplierUltimateBeneficialOwnerLlmDto u : ubos) {
                if (u == null || u.getOwnerName() == null || u.getOwnerName().isBlank()) {
                    continue;
                }
                SupplierUltimateBeneficialOwner row = new SupplierUltimateBeneficialOwner();
                row.setLegalIdentity(legal);
                row.setOwnerName(u.getOwnerName().trim());
                row.setOwnershipPercentage(u.getOwnershipPercentage());
                row.setRiskFlags(emptyToNull(u.getRiskFlags()));
                uboRepository.save(row);
            }
        }
    }

    private static String emptyToNull(String s) {
        if (s == null || s.isBlank()) {
            return null;
        }
        return s;
    }
}
