package com.exiger.supplierportal.model.aboutpage;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Data
@Table(name = "supplier_about_page_profile", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"supplier_id"})
})
public class SupplierAboutPageProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "supplier_id", nullable = false, unique = true)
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
}
