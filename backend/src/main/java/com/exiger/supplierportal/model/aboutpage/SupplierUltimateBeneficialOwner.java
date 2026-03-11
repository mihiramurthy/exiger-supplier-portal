package com.exiger.supplierportal.model.aboutpage;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;

@Entity
@Data
@Table(name = "supplier_ultimate_beneficial_owner")
public class SupplierUltimateBeneficialOwner {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "legal_identity_id", nullable = false)
    private SupplierLegalIdentity legalIdentity;

    @Column(name = "owner_name", nullable = false)
    private String ownerName;

    @Column(name = "ownership_percentage", precision = 5, scale = 2)
    private BigDecimal ownershipPercentage;

    @Column(name = "risk_flags", columnDefinition = "TEXT")
    private String riskFlags;
}
