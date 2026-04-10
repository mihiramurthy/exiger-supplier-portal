package com.exiger.supplierportal.model.aboutpage;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "supplier_risk_assessment")
public class SupplierRiskAssessment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "profile_id", nullable = false)
    private SupplierAboutPageProfile profile;

    @Column(name = "risk_domain", nullable = false)
    private String riskDomain;

    @Column(name = "area_or_metric")
    private String areaOrMetric;

    @Column(name = "status_or_data", columnDefinition = "TEXT")
    private String statusOrData;

    @Column(name = "risk_level")
    private String riskLevel;

    @Column(name = "source_or_evidence", columnDefinition = "TEXT")
    private String sourceOrEvidence;
}
