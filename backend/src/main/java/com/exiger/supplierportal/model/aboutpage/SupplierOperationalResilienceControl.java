package com.exiger.supplierportal.model.aboutpage;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "supplier_operational_resilience_control")
public class SupplierOperationalResilienceControl {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "profile_id", nullable = false)
    private SupplierAboutPageProfile profile;

    @Column(name = "control_area", nullable = false)
    private String controlArea;

    @Column(name = "status")
    private String status;

    @Column(name = "evidence", columnDefinition = "TEXT")
    private String evidence;

    @Column(name = "residual_risk")
    private String residualRisk;
}
