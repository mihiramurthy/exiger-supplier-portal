package com.exiger.supplierportal.model.aboutpage;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;

@Entity
@Data
@Table(name = "supplier_mitigation_plan_item")
public class SupplierMitigationPlanItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "profile_id", nullable = false)
    private SupplierAboutPageProfile profile;

    @Column(name = "risk_identified", nullable = false, columnDefinition = "TEXT")
    private String riskIdentified;

    @Column(name = "mitigation_action", columnDefinition = "TEXT")
    private String mitigationAction;

    @Column(name = "owner")
    private String owner;

    @Column(name = "deadline_date")
    private LocalDate deadlineDate;

    @Column(name = "status")
    private String status;
}
