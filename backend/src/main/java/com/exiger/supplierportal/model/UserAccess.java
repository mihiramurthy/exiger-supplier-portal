package com.exiger.supplierportal.model;

import com.exiger.supplierportal.enums.UserRole;
import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.time.Instant;

/**
 * Represents a client-supplier relationship that a user has access to
 * Primary key is id
 * The client_supplier_id references a client-supplier relationship
 * The user_email references a user
 * UniqueConstraint on client_supplier_id and user_email to ensure no duplicate access for a user
 * date_created and date_updated are automatically set by the database, representing the creation and last modification dates
 */
@Entity
@Data
@Table(name = "user_access", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"client_supplier_id", "user_email"})
})
public class UserAccess {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "client_supplier_id", nullable = false)
    private ClientSupplier clientSupplier;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_email", referencedColumnName = "user_email", nullable = false)
    private UserAccount userAccount;

    @Enumerated(EnumType.STRING)
    @Column(name = "user_role", nullable = false)
    private UserRole userRole;

    @CreationTimestamp
    @Column(name = "date_created", updatable = false, nullable = false)
    private Instant dateCreated;

    @UpdateTimestamp
    @Column(name = "date_updated", nullable = false)
    private Instant dateUpdated;
}
