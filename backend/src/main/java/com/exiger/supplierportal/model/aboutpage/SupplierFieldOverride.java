package com.exiger.supplierportal.model.aboutpage;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Data
@Table(name = "supplier_field_override", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"entity_type", "entity_id", "field_name"})
})
public class SupplierFieldOverride {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "profile_id", nullable = false)
    private SupplierAboutPageProfile profile;

    @Column(name = "entity_type", nullable = false, length = 100)
    private String entityType;

    @Column(name = "entity_id", nullable = false)
    private Long entityId;

    @Column(name = "field_name", nullable = false, length = 100)
    private String fieldName;

    @Column(name = "user_overridden", nullable = false)
    private Boolean userOverridden = true;

    @Column(name = "confidence", nullable = false, precision = 3, scale = 2)
    private BigDecimal confidence = new BigDecimal("1.00");

    @Column(name = "overridden_at", nullable = false)
    private Instant overriddenAt;

    @PrePersist
    @PreUpdate
    protected void onSave() {
        this.overriddenAt = Instant.now();
    }
}
