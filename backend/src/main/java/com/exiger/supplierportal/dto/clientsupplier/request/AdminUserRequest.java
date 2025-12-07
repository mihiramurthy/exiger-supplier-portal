package com.exiger.supplierportal.dto.clientsupplier.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * Request DTO for filtering admin users.
 * Contains clientSupplierId (required) and optional filters: firstName, lastName, email, and userRole.
 */
@Schema(description = "Request object containing data to identify a specific client-supplier relationship")
@Data
public class AdminUserRequest {
    @Schema(description = "Unique identifier for the ClientSupplier table. Used to reference rows in UserAccess belonging to the relationship", example = "[client-supplier-id]")
    @NotNull
    private Long clientSupplierId;
}

@Data
public class AdminUserRequest {
    private Long clientSupplierId;
    private String firstName;
    private String lastName;
    private String email;
    private UserRole userRole;
}