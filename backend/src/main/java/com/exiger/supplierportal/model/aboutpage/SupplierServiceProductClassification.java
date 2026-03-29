package com.exiger.supplierportal.model.aboutpage;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "supplier_service_product_classification")
public class SupplierServiceProductClassification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false)
    @JoinColumn(name = "profile_id", nullable = false, unique = true)
    private SupplierAboutPageProfile profile;

    @Column(name = "primary_service_category")
    private String primaryServiceCategory;

    @Column(name = "subcategory")
    private String subcategory;

    @Column(name = "naics_industry_code")
    private String naicsIndustryCode;

    @Column(name = "strategic_supplier_type")
    private String strategicSupplierType;

    @Column(name = "sole_source")
    private Boolean soleSource;
}
