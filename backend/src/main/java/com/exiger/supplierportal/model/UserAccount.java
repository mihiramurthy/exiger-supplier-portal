package com.exiger.supplierportal.model;

import com.exiger.supplierportal.enums.GlobalRole;
import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import java.time.Instant;

/**
 * Represents an account for a user to log into the supplier portal
 * Primary key is userEmail
 * Attributes for first and last name
 * date_created is automatically set by the database, representing the creation date
 */
@Entity
@Data
@Table(name = "user_account")
public class UserAccount {

    @Id
    @Column(name = "user_email", nullable = false, unique = true)
    private String userEmail;

    @Column(name = "first_name", nullable = false)
    private String firstName;

    @Column(name = "last_name", nullable = false)
    private String lastName;

    @Enumerated(EnumType.STRING)
    @Column(name = "global_role")
    private GlobalRole globalRole;

    @CreationTimestamp
    @Column(name = "date_created", updatable = false, nullable = false)
    private Instant dateCreated;

}
