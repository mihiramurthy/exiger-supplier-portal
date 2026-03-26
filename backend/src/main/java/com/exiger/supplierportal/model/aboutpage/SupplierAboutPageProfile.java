package com.exiger.supplierportal.model.aboutpage;

import com.exiger.supplierportal.model.ClientSupplier;
import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

@Entity
@Data
@Table(name = "supplier_about_page_profile", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"client_supplier_id"})
})
public class SupplierAboutPageProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "client_supplier_id", nullable = false)
    private ClientSupplier clientSupplier;

    @Column(name = "supplier_id", nullable = false)
    private String supplierId;

    @Column(name = "template_version")
    private String templateVersion;

    @Column(name = "overall_criticality_tier")
    private String overallCriticalityTier;

    @Column(name = "composite_risk_score", precision = 8, scale = 3)
    private BigDecimal compositeRiskScore;

    @Column(name = "overall_supplier_risk_tier")
    private String overallSupplierRiskTier;

    @Column(name = "recommended_action")
    private String recommendedAction;

    @Column(name = "executive_summary", columnDefinition = "TEXT")
    private String executiveSummary;

    @Column(name = "created_at")
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;

    @ToString.Exclude @EqualsAndHashCode.Exclude
    @OneToOne(mappedBy = "profile", fetch = FetchType.LAZY)
    private SupplierLegalIdentity legalIdentity;

    @ToString.Exclude @EqualsAndHashCode.Exclude
    @OneToOne(mappedBy = "profile", fetch = FetchType.LAZY)
    private SupplierServiceProductClassification serviceProductClassification;

    @ToString.Exclude @EqualsAndHashCode.Exclude
    @OneToMany(mappedBy = "profile", fetch = FetchType.LAZY)
    private Set<SupplierCapability> capabilities = new HashSet<>();

    @ToString.Exclude @EqualsAndHashCode.Exclude
    @OneToMany(mappedBy = "profile", fetch = FetchType.LAZY)
    private Set<SupplierCorporateStructureEntry> corporateStructureEntries = new HashSet<>();

    @ToString.Exclude @EqualsAndHashCode.Exclude
    @OneToMany(mappedBy = "profile", fetch = FetchType.LAZY)
    private Set<SupplierTechnicalDepth> technicalDepths = new HashSet<>();

    @ToString.Exclude @EqualsAndHashCode.Exclude
    @OneToMany(mappedBy = "profile", fetch = FetchType.LAZY)
    private Set<SupplierCriticalityFactor> criticalityFactors = new HashSet<>();

    @ToString.Exclude @EqualsAndHashCode.Exclude
    @OneToMany(mappedBy = "profile", fetch = FetchType.LAZY)
    private Set<SupplierDomainWeightedScore> domainWeightedScores = new HashSet<>();

    @ToString.Exclude @EqualsAndHashCode.Exclude
    @OneToMany(mappedBy = "profile", fetch = FetchType.LAZY)
    private Set<SupplierRiskAssessment> riskAssessments = new HashSet<>();

    @ToString.Exclude @EqualsAndHashCode.Exclude
    @OneToMany(mappedBy = "profile", fetch = FetchType.LAZY)
    private Set<SupplierInherentResidualRisk> inherentResidualRisks = new HashSet<>();

    @ToString.Exclude @EqualsAndHashCode.Exclude
    @OneToMany(mappedBy = "profile", fetch = FetchType.LAZY)
    private Set<SupplierOperationalResilienceControl> operationalResilienceControls = new HashSet<>();

    @ToString.Exclude @EqualsAndHashCode.Exclude
    @OneToMany(mappedBy = "profile", fetch = FetchType.LAZY)
    private Set<SupplierFourthPartyExposure> fourthPartyExposures = new HashSet<>();

    @ToString.Exclude @EqualsAndHashCode.Exclude
    @OneToMany(mappedBy = "profile", fetch = FetchType.LAZY)
    private Set<SupplierMonitoringFramework> monitoringFramework = new HashSet<>();

    @ToString.Exclude @EqualsAndHashCode.Exclude
    @OneToMany(mappedBy = "profile", fetch = FetchType.LAZY)
    private Set<SupplierMitigationPlanItem> mitigationPlanItems = new HashSet<>();
}
