package com.exiger.supplierportal.model.aboutpage;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;

@Entity
@Data
@Table(name = "supplier_corporate_structure_entry")
public class SupplierCorporateStructureEntry {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "profile_id", nullable = false)
    private SupplierAboutPageProfile profile;

    @Column(name = "entity_name", nullable = false)
    private String entityName;

    @Column(name = "jurisdiction")
    private String jurisdiction;

    @Column(name = "function_role")
    private String functionRole;

    @Column(name = "ownership_percentage", precision = 5, scale = 2)
    private BigDecimal ownershipPercentage;

    @Column(name = "risk_flags", columnDefinition = "TEXT")
    private String riskFlags;
}
