package com.exiger.supplierportal.model.aboutpage;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;

@Entity
@Data
@Table(name = "supplier_domain_weighted_score", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"profile_id", "domain"})
})
public class SupplierDomainWeightedScore {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "profile_id", nullable = false)
    private SupplierAboutPageProfile profile;

    @Column(name = "domain", nullable = false)
    private String domain;

    @Column(name = "weight_percentage", precision = 5, scale = 2)
    private BigDecimal weightPercentage;

    @Column(name = "score", precision = 5, scale = 2)
    private BigDecimal score;

    @Column(name = "weighted_total", precision = 8, scale = 3)
    private BigDecimal weightedTotal;
}
