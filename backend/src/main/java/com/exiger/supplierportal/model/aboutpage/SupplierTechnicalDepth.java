package com.exiger.supplierportal.model.aboutpage;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "supplier_technical_depth")
public class SupplierTechnicalDepth {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "profile_id", nullable = false)
    private SupplierAboutPageProfile profile;

    @Column(name = "capability_name", nullable = false)
    private String capabilityName;

    @Column(name = "key_specs", columnDefinition = "TEXT")
    private String keySpecs;

    @Column(name = "standards_systems", columnDefinition = "TEXT")
    private String standardsSystems;

    @Column(name = "redundancy_details", columnDefinition = "TEXT")
    private String redundancyDetails;
}
