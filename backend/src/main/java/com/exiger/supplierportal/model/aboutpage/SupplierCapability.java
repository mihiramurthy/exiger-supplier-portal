package com.exiger.supplierportal.model.aboutpage;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "supplier_capability")
public class SupplierCapability {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "profile_id", nullable = false)
    private SupplierAboutPageProfile profile;

    @Column(name = "capability_domain", nullable = false)
    private String capabilityDomain;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "in_house_or_outsourced")
    private String inHouseOrOutsourced;

    @Column(name = "location")
    private String location;

    @Column(name = "capacity_highlights", columnDefinition = "TEXT")
    private String capacityHighlights;
}
