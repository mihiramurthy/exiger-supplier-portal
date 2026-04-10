package com.exiger.supplierportal.model.aboutpage;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

import java.util.HashSet;
import java.util.Set;

@Entity
@Data
@Table(name = "supplier_legal_identity")
public class SupplierLegalIdentity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false)
    @JoinColumn(name = "profile_id", nullable = false, unique = true)
    private SupplierAboutPageProfile profile;

    @Column(name = "legal_name")
    private String legalName;

    @Column(name = "dba_names", columnDefinition = "TEXT")
    private String dbaNames;

    @Column(name = "registration_numbers", columnDefinition = "TEXT")
    private String registrationNumbers;

    @Column(name = "duns_uei")
    private String dunsUei;

    @Column(name = "tax_id")
    private String taxId;

    @Column(name = "country_of_incorporation")
    private String countryOfIncorporation;

    @Column(name = "year_established")
    private Integer yearEstablished;

    @Column(name = "ownership_type")
    private String ownershipType;

    @Column(name = "parent_company")
    private String parentCompany;

    @Column(name = "sanctions_screening_status")
    private String sanctionsScreeningStatus;

    @Column(name = "adverse_media_screening_status")
    private String adverseMediaScreeningStatus;

    @ToString.Exclude @EqualsAndHashCode.Exclude
    @OneToMany(mappedBy = "legalIdentity", fetch = FetchType.LAZY)
    private Set<SupplierUltimateBeneficialOwner> ultimateBeneficialOwners = new HashSet<>();
}
