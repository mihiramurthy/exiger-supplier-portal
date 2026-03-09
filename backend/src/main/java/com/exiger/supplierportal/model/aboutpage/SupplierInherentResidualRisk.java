package com.exiger.supplierportal.model.aboutpage;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "supplier_inherent_residual_risk")
public class SupplierInherentResidualRisk {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "profile_id", nullable = false)
    private SupplierAboutPageProfile profile;

    @Column(name = "risk_domain", nullable = false)
    private String riskDomain;

    @Column(name = "inherent_risk")
    private String inherentRisk;

    @Column(name = "control_strength_or_controls_present", columnDefinition = "TEXT")
    private String controlStrengthOrControlsPresent;

    @Column(name = "residual_risk")
    private String residualRisk;
}
