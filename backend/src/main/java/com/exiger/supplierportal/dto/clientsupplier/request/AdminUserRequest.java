package com.exiger.supplierportal.dto.clientsupplier.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import com.exiger.supplierportal.enums.UserRole;


/**
 * Request DTO for filtering admin users.
 * Contains clientSupplierId (required) and optional filters: firstName, lastName, email, and userRole.
 */
@Schema(description = "Request object for filtering admin users within a client-supplier relationship")
@Data
public class AdminUserRequest {
    @Schema(description = "Unique identifier for the client-supplier relationship", example = "1")
    @NotNull
    private Long clientSupplierId;

    @Schema(description = "Filter by user's first name (case-insensitive partial match)", example = "John")
    private String firstName;

    @Schema(description = "Filter by user's last name (case-insensitive partial match)", example = "Doe")
    private String lastName;

    @Schema(description = "Filter by user's email (case-insensitive partial match)", example = "john.doe@example.com")
    private String email;

    @Schema(description = "Filter by user role", example = "ADMIN", allowableValues = {"ADMIN", "BASE", "DEACTIVATED"})
    private UserRole userRole;
}