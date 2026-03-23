package com.exiger.supplierportal.model.aboutpage;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "supplier_monitoring_framework")
public class SupplierMonitoringFramework {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "profile_id", nullable = false)
    private SupplierAboutPageProfile profile;

    @Column(name = "area", nullable = false)
    private String area;

    @Column(name = "monitoring_frequency")
    private String monitoringFrequency;

    @Column(name = "data_source")
    private String dataSource;

    @Column(name = "owner")
    private String owner;
}
