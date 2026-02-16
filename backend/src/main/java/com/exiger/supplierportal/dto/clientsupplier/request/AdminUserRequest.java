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
    @NotNull
    private Long clientSupplierId;
    private String firstName;
    private String lastName;
    private String email;
    private UserRole userRole;
}