package com.exiger.supplierportal.model.aboutpage;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "supplier_fourth_party_exposure")
public class SupplierFourthPartyExposure {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "profile_id", nullable = false)
    private SupplierAboutPageProfile profile;

    @Column(name = "category", nullable = false)
    private String category;

    @Column(name = "details", columnDefinition = "TEXT")
    private String details;
}
