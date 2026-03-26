package com.exiger.supplierportal.service.aboutpage;

import com.exiger.supplierportal.dto.aboutpage.SupplierAboutPageResponse;
import com.exiger.supplierportal.dto.aboutpage.SupplierAboutPageResponse.*;
import com.exiger.supplierportal.exception.ProfileNotFoundException;
import com.exiger.supplierportal.model.aboutpage.*;
import com.exiger.supplierportal.repository.aboutpage.SupplierAboutPageProfileRepository;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class SupplierAboutPageService {

    private final SupplierAboutPageProfileRepository profileRepository;
    private final EntityManager entityManager;

    public SupplierAboutPageResponse getAboutPageData(String clientId, String supplierId) {
        SupplierAboutPageProfile profile = profileRepository.findByClientSupplier_Client_ClientIdAndSupplierId(clientId, supplierId)
                .orElseThrow(() -> new ProfileNotFoundException(supplierId));

        Long profileId = profile.getId();

        SupplierAboutPageResponse response = new SupplierAboutPageResponse();
        response.setSupplierId(supplierId);
        response.setProfile(toProfile(profile));

        SupplierLegalIdentity legalIdentity = findOne(SupplierLegalIdentity.class,
                "SELECT e FROM SupplierLegalIdentity e WHERE e.profile.id = :id", profileId);
        if (legalIdentity != null) {
            LegalIdentity legalIdentityDto = toLegalIdentity(legalIdentity);
            legalIdentityDto.setUltimateBeneficialOwners(
                    findMany(SupplierUltimateBeneficialOwner.class,
                            "SELECT e FROM SupplierUltimateBeneficialOwner e WHERE e.legalIdentity.id = :id",
                            legalIdentity.getId())
                            .stream().map(this::toUbo).toList()
            );
            response.setLegalIdentity(legalIdentityDto);
        }

        SupplierServiceProductClassification spc = findOne(SupplierServiceProductClassification.class,
                "SELECT e FROM SupplierServiceProductClassification e WHERE e.profile.id = :id", profileId);
        if (spc != null) {
            response.setServiceProductClassification(toServiceProductClassification(spc));
        }

        response.setCapabilities(
                findMany(SupplierCapability.class,
                        "SELECT e FROM SupplierCapability e WHERE e.profile.id = :id", profileId)
                        .stream().map(this::toCapability).toList());
        response.setCorporateStructureEntries(
                findMany(SupplierCorporateStructureEntry.class,
                        "SELECT e FROM SupplierCorporateStructureEntry e WHERE e.profile.id = :id", profileId)
                        .stream().map(this::toCorporateStructureEntry).toList());
        response.setTechnicalDepths(
                findMany(SupplierTechnicalDepth.class,
                        "SELECT e FROM SupplierTechnicalDepth e WHERE e.profile.id = :id", profileId)
                        .stream().map(this::toTechnicalDepth).toList());
        response.setCriticalityFactors(
                findMany(SupplierCriticalityFactor.class,
                        "SELECT e FROM SupplierCriticalityFactor e WHERE e.profile.id = :id", profileId)
                        .stream().map(this::toCriticalityFactor).toList());
        response.setDomainWeightedScores(
                findMany(SupplierDomainWeightedScore.class,
                        "SELECT e FROM SupplierDomainWeightedScore e WHERE e.profile.id = :id", profileId)
                        .stream().map(this::toDomainWeightedScore).toList());
        response.setRiskAssessments(
                findMany(SupplierRiskAssessment.class,
                        "SELECT e FROM SupplierRiskAssessment e WHERE e.profile.id = :id", profileId)
                        .stream().map(this::toRiskAssessment).toList());
        response.setInherentResidualRisks(
                findMany(SupplierInherentResidualRisk.class,
                        "SELECT e FROM SupplierInherentResidualRisk e WHERE e.profile.id = :id", profileId)
                        .stream().map(this::toInherentResidualRisk).toList());
        response.setOperationalResilienceControls(
                findMany(SupplierOperationalResilienceControl.class,
                        "SELECT e FROM SupplierOperationalResilienceControl e WHERE e.profile.id = :id", profileId)
                        .stream().map(this::toOperationalResilienceControl).toList());
        response.setFourthPartyExposures(
                findMany(SupplierFourthPartyExposure.class,
                        "SELECT e FROM SupplierFourthPartyExposure e WHERE e.profile.id = :id", profileId)
                        .stream().map(this::toFourthPartyExposure).toList());
        response.setMonitoringFramework(
                findMany(SupplierMonitoringFramework.class,
                        "SELECT e FROM SupplierMonitoringFramework e WHERE e.profile.id = :id", profileId)
                        .stream().map(this::toMonitoringFramework).toList());
        response.setMitigationPlanItems(
                findMany(SupplierMitigationPlanItem.class,
                        "SELECT e FROM SupplierMitigationPlanItem e WHERE e.profile.id = :id", profileId)
                        .stream().map(this::toMitigationPlanItem).toList());

        return response;
    }

    private <T> List<T> findMany(Class<T> entityClass, String jpql, Long id) {
        return entityManager.createQuery(jpql, entityClass)
                .setParameter("id", id)
                .getResultList();
    }

    private <T> T findOne(Class<T> entityClass, String jpql, Long id) {
        List<T> results = entityManager.createQuery(jpql, entityClass)
                .setParameter("id", id)
                .getResultList();
        return results.isEmpty() ? null : results.get(0);
    }

    private Profile toProfile(SupplierAboutPageProfile e) {
        Profile dto = new Profile();
        dto.setTemplateVersion(e.getTemplateVersion());
        dto.setOverallCriticalityTier(e.getOverallCriticalityTier());
        dto.setCompositeRiskScore(e.getCompositeRiskScore());
        dto.setOverallSupplierRiskTier(e.getOverallSupplierRiskTier());
        dto.setRecommendedAction(e.getRecommendedAction());
        dto.setExecutiveSummary(e.getExecutiveSummary());
        dto.setCreatedAt(e.getCreatedAt());
        dto.setUpdatedAt(e.getUpdatedAt());
        return dto;
    }

    private LegalIdentity toLegalIdentity(SupplierLegalIdentity e) {
        LegalIdentity dto = new LegalIdentity();
        dto.setId(e.getId());
        dto.setLegalName(e.getLegalName());
        dto.setDbaNames(e.getDbaNames());
        dto.setRegistrationNumbers(e.getRegistrationNumbers());
        dto.setDunsUei(e.getDunsUei());
        dto.setTaxId(e.getTaxId());
        dto.setCountryOfIncorporation(e.getCountryOfIncorporation());
        dto.setYearEstablished(e.getYearEstablished());
        dto.setOwnershipType(e.getOwnershipType());
        dto.setParentCompany(e.getParentCompany());
        dto.setSanctionsScreeningStatus(e.getSanctionsScreeningStatus());
        dto.setAdverseMediaScreeningStatus(e.getAdverseMediaScreeningStatus());
        return dto;
    }

    private UltimateBeneficialOwner toUbo(SupplierUltimateBeneficialOwner e) {
        UltimateBeneficialOwner dto = new UltimateBeneficialOwner();
        dto.setId(e.getId());
        dto.setOwnerName(e.getOwnerName());
        dto.setOwnershipPercentage(e.getOwnershipPercentage());
        dto.setRiskFlags(e.getRiskFlags());
        return dto;
    }

    private ServiceProductClassification toServiceProductClassification(SupplierServiceProductClassification e) {
        ServiceProductClassification dto = new ServiceProductClassification();
        dto.setId(e.getId());
        dto.setPrimaryServiceCategory(e.getPrimaryServiceCategory());
        dto.setSubcategory(e.getSubcategory());
        dto.setNaicsIndustryCode(e.getNaicsIndustryCode());
        dto.setStrategicSupplierType(e.getStrategicSupplierType());
        dto.setSoleSource(e.getSoleSource());
        return dto;
    }

    private Capability toCapability(SupplierCapability e) {
        Capability dto = new Capability();
        dto.setId(e.getId());
        dto.setCapabilityDomain(e.getCapabilityDomain());
        dto.setDescription(e.getDescription());
        dto.setInHouseOrOutsourced(e.getInHouseOrOutsourced());
        dto.setLocation(e.getLocation());
        dto.setCapacityHighlights(e.getCapacityHighlights());
        return dto;
    }

    private CorporateStructureEntry toCorporateStructureEntry(SupplierCorporateStructureEntry e) {
        CorporateStructureEntry dto = new CorporateStructureEntry();
        dto.setId(e.getId());
        dto.setEntityName(e.getEntityName());
        dto.setJurisdiction(e.getJurisdiction());
        dto.setFunctionRole(e.getFunctionRole());
        dto.setOwnershipPercentage(e.getOwnershipPercentage());
        dto.setRiskFlags(e.getRiskFlags());
        return dto;
    }

    private TechnicalDepth toTechnicalDepth(SupplierTechnicalDepth e) {
        TechnicalDepth dto = new TechnicalDepth();
        dto.setId(e.getId());
        dto.setCapabilityName(e.getCapabilityName());
        dto.setKeySpecs(e.getKeySpecs());
        dto.setStandardsSystems(e.getStandardsSystems());
        dto.setRedundancyDetails(e.getRedundancyDetails());
        return dto;
    }

    private CriticalityFactor toCriticalityFactor(SupplierCriticalityFactor e) {
        CriticalityFactor dto = new CriticalityFactor();
        dto.setId(e.getId());
        dto.setFactorName(e.getFactorName());
        dto.setRating(e.getRating());
        dto.setRationale(e.getRationale());
        return dto;
    }

    private DomainWeightedScore toDomainWeightedScore(SupplierDomainWeightedScore e) {
        DomainWeightedScore dto = new DomainWeightedScore();
        dto.setId(e.getId());
        dto.setDomain(e.getDomain());
        dto.setWeightPercentage(e.getWeightPercentage());
        dto.setScore(e.getScore());
        dto.setWeightedTotal(e.getWeightedTotal());
        return dto;
    }

    private RiskAssessment toRiskAssessment(SupplierRiskAssessment e) {
        RiskAssessment dto = new RiskAssessment();
        dto.setId(e.getId());
        dto.setRiskDomain(e.getRiskDomain());
        dto.setAreaOrMetric(e.getAreaOrMetric());
        dto.setStatusOrData(e.getStatusOrData());
        dto.setRiskLevel(e.getRiskLevel());
        dto.setSourceOrEvidence(e.getSourceOrEvidence());
        return dto;
    }

    private InherentResidualRisk toInherentResidualRisk(SupplierInherentResidualRisk e) {
        InherentResidualRisk dto = new InherentResidualRisk();
        dto.setId(e.getId());
        dto.setRiskDomain(e.getRiskDomain());
        dto.setInherentRisk(e.getInherentRisk());
        dto.setControlStrengthOrControlsPresent(e.getControlStrengthOrControlsPresent());
        dto.setResidualRisk(e.getResidualRisk());
        return dto;
    }

    private OperationalResilienceControl toOperationalResilienceControl(SupplierOperationalResilienceControl e) {
        OperationalResilienceControl dto = new OperationalResilienceControl();
        dto.setId(e.getId());
        dto.setControlArea(e.getControlArea());
        dto.setStatus(e.getStatus());
        dto.setEvidence(e.getEvidence());
        dto.setResidualRisk(e.getResidualRisk());
        return dto;
    }

    private FourthPartyExposure toFourthPartyExposure(SupplierFourthPartyExposure e) {
        FourthPartyExposure dto = new FourthPartyExposure();
        dto.setId(e.getId());
        dto.setCategory(e.getCategory());
        dto.setDetails(e.getDetails());
        return dto;
    }

    private MonitoringFramework toMonitoringFramework(SupplierMonitoringFramework e) {
        MonitoringFramework dto = new MonitoringFramework();
        dto.setId(e.getId());
        dto.setArea(e.getArea());
        dto.setMonitoringFrequency(e.getMonitoringFrequency());
        dto.setDataSource(e.getDataSource());
        dto.setOwner(e.getOwner());
        return dto;
    }

    private MitigationPlanItem toMitigationPlanItem(SupplierMitigationPlanItem e) {
        MitigationPlanItem dto = new MitigationPlanItem();
        dto.setId(e.getId());
        dto.setRiskIdentified(e.getRiskIdentified());
        dto.setMitigationAction(e.getMitigationAction());
        dto.setOwner(e.getOwner());
        dto.setDeadlineDate(e.getDeadlineDate());
        dto.setStatus(e.getStatus());
        return dto;
    }
}
