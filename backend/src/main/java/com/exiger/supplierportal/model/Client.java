package com.exiger.supplierportal.model;

import jakarta.persistence.*;
import lombok.Data;

/**
 * Represents a client.
 * Primary key is clientID.
 * clientName represents the client's company name.
 */
@Entity
@Data
@Table(name = "client")
public class Client {
    @Id
    @Column(name = "client_id")
    private String clientId;

    @Column(name = "client_name", nullable = false)
    private String clientName;
}