package com.exiger.supplierportal.model.aboutpage;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "supplier_criticality_factor")
public class SupplierCriticalityFactor {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "profile_id", nullable = false)
    private SupplierAboutPageProfile profile;

    @Column(name = "factor_name", nullable = false)
    private String factorName;

    @Column(name = "rating")
    private Integer rating;

    @Column(name = "rationale", columnDefinition = "TEXT")
    private String rationale;
}
