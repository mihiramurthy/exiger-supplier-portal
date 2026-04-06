package com.exiger.supplierportal.dto.aboutpage;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Schema(description = "Complete about page data for a supplier, grouped by entity type")
@Data
public class SupplierAboutPageResponse {

    @Schema(description = "Supplier ID this profile belongs to")
    private String supplierId;

    @Schema(description = "Core profile summary fields")
    private Profile profile;

    @Schema(description = "Legal identity and beneficial ownership information")
    private LegalIdentity legalIdentity;

    @Schema(description = "Service and product classification")
    private ServiceProductClassification serviceProductClassification;

    @Schema(description = "Capabilities offered by the supplier")
    private List<Capability> capabilities;

    @Schema(description = "Corporate structure entries")
    private List<CorporateStructureEntry> corporateStructureEntries;

    @Schema(description = "Technical depth details per capability")
    private List<TechnicalDepth> technicalDepths;

    @Schema(description = "Criticality factors and their ratings")
    private List<CriticalityFactor> criticalityFactors;

    @Schema(description = "Domain-weighted risk scores")
    private List<DomainWeightedScore> domainWeightedScores;

    @Schema(description = "Risk assessments by domain")
    private List<RiskAssessment> riskAssessments;

    @Schema(description = "Inherent and residual risk entries by domain")
    private List<InherentResidualRisk> inherentResidualRisks;

    @Schema(description = "Operational resilience controls")
    private List<OperationalResilienceControl> operationalResilienceControls;

    @Schema(description = "Fourth-party (sub-supplier) exposure entries")
    private List<FourthPartyExposure> fourthPartyExposures;

    @Schema(description = "Ongoing monitoring framework entries")
    private List<MonitoringFramework> monitoringFramework;

    @Schema(description = "Mitigation plan items for identified risks")
    private List<MitigationPlanItem> mitigationPlanItems;

    // ── Inner types ───────────────────────────────────────────────────────────

    @Data
    public static class Profile {
        private String templateVersion;
        private String overallCriticalityTier;
        private BigDecimal compositeRiskScore;
        private String overallSupplierRiskTier;
        private String recommendedAction;
        private String executiveSummary;
        private Instant createdAt;
        private Instant updatedAt;
    }

    @Data
    public static class LegalIdentity {
        private Long id;
        private String legalName;
        private String dbaNames;
        private String registrationNumbers;
        private String dunsUei;
        private String taxId;
        private String countryOfIncorporation;
        private Integer yearEstablished;
        private String ownershipType;
        private String parentCompany;
        private String sanctionsScreeningStatus;
        private String adverseMediaScreeningStatus;
        private List<UltimateBeneficialOwner> ultimateBeneficialOwners;
    }

    @Data
    public static class UltimateBeneficialOwner {
        private Long id;
        private String ownerName;
        private BigDecimal ownershipPercentage;
        private String riskFlags;
    }

    @Data
    public static class ServiceProductClassification {
        private Long id;
        private String primaryServiceCategory;
        private String subcategory;
        private String naicsIndustryCode;
        private String strategicSupplierType;
        private Boolean soleSource;
    }

    @Data
    public static class Capability {
        private Long id;
        private String capabilityDomain;
        private String description;
        private String inHouseOrOutsourced;
        private String location;
        private String capacityHighlights;
    }

    @Data
    public static class CorporateStructureEntry {
        private Long id;
        private String entityName;
        private String jurisdiction;
        private String functionRole;
        private BigDecimal ownershipPercentage;
        private String riskFlags;
    }

    @Data
    public static class TechnicalDepth {
        private Long id;
        private String capabilityName;
        private String keySpecs;
        private String standardsSystems;
        private String redundancyDetails;
    }

    @Data
    public static class CriticalityFactor {
        private Long id;
        private String factorName;
        private Integer rating;
        private String rationale;
    }

    @Data
    public static class DomainWeightedScore {
        private Long id;
        private String domain;
        private BigDecimal weightPercentage;
        private BigDecimal score;
        private BigDecimal weightedTotal;
    }

    @Data
    public static class RiskAssessment {
        private Long id;
        private String riskDomain;
        private String areaOrMetric;
        private String statusOrData;
        private String riskLevel;
        private String sourceOrEvidence;
    }

    @Data
    public static class InherentResidualRisk {
        private Long id;
        private String riskDomain;
        private String inherentRisk;
        private String controlStrengthOrControlsPresent;
        private String residualRisk;
    }

    @Data
    public static class OperationalResilienceControl {
        private Long id;
        private String controlArea;
        private String status;
        private String evidence;
        private String residualRisk;
    }

    @Data
    public static class FourthPartyExposure {
        private Long id;
        private String category;
        private String details;
    }

    @Data
    public static class MonitoringFramework {
        private Long id;
        private String area;
        private String monitoringFrequency;
        private String dataSource;
        private String owner;
    }

    @Data
    public static class MitigationPlanItem {
        private Long id;
        private String riskIdentified;
        private String mitigationAction;
        private String owner;
        private LocalDate deadlineDate;
        private String status;
    }
}
