package com.exiger.supplierportal.service.aboutpage;

import com.exiger.supplierportal.dto.aboutpage.SupplierAboutPageResponse;
import com.exiger.supplierportal.dto.aboutpage.SupplierAboutPageResponse.*;
import com.exiger.supplierportal.exception.ProfileNotFoundException;
import com.exiger.supplierportal.model.aboutpage.*;
import com.exiger.supplierportal.repository.aboutpage.SupplierAboutPageProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class SupplierAboutPageService {

    private final SupplierAboutPageProfileRepository profileRepository;

    public SupplierAboutPageResponse getAboutPageData(String clientId, String supplierId) {
        SupplierAboutPageProfile profile = profileRepository.findByClientIdAndSupplierId(clientId, supplierId)
                .orElseThrow(() -> new ProfileNotFoundException(supplierId));

        SupplierAboutPageResponse response = new SupplierAboutPageResponse();
        response.setSupplierId(supplierId);
        response.setProfile(toProfile(profile));

        if (profile.getLegalIdentity() != null) {
            LegalIdentity legalIdentityDto = toLegalIdentity(profile.getLegalIdentity());
            legalIdentityDto.setUltimateBeneficialOwners(
                    profile.getLegalIdentity().getUltimateBeneficialOwners()
                            .stream().map(this::toUbo).toList()
            );
            response.setLegalIdentity(legalIdentityDto);
        }

        if (profile.getServiceProductClassification() != null) {
            response.setServiceProductClassification(
                    toServiceProductClassification(profile.getServiceProductClassification()));
        }

        response.setCapabilities(
                profile.getCapabilities().stream().map(this::toCapability).toList());
        response.setCorporateStructureEntries(
                profile.getCorporateStructureEntries().stream().map(this::toCorporateStructureEntry).toList());
        response.setTechnicalDepths(
                profile.getTechnicalDepths().stream().map(this::toTechnicalDepth).toList());
        response.setCriticalityFactors(
                profile.getCriticalityFactors().stream().map(this::toCriticalityFactor).toList());
        response.setDomainWeightedScores(
                profile.getDomainWeightedScores().stream().map(this::toDomainWeightedScore).toList());
        response.setRiskAssessments(
                profile.getRiskAssessments().stream().map(this::toRiskAssessment).toList());
        response.setInherentResidualRisks(
                profile.getInherentResidualRisks().stream().map(this::toInherentResidualRisk).toList());
        response.setOperationalResilienceControls(
                profile.getOperationalResilienceControls().stream().map(this::toOperationalResilienceControl).toList());
        response.setFourthPartyExposures(
                profile.getFourthPartyExposures().stream().map(this::toFourthPartyExposure).toList());
        response.setMonitoringFramework(
                profile.getMonitoringFramework().stream().map(this::toMonitoringFramework).toList());
        response.setMitigationPlanItems(
                profile.getMitigationPlanItems().stream().map(this::toMitigationPlanItem).toList());

        return response;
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
