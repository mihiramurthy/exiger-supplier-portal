package com.exiger.supplierportal.dto.clientsupplier.request;

import com.exiger.supplierportal.enums.UserRole;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * DTO for receiving data needed to invite a new suppplier from an admin user's dashboard.
 * Requires 1Exiger's customer id for the client and a supplier email, as well as the user role.
 */
@Schema(description = "Request object containing data to send to OneExiger to send an email invitation for a supplier")
@Data
public class AdminInviteRequest {
   @Schema(description = "Unique identifier for the client", example = "[client-id]")
   @NotBlank(message = "Client ID is required")
   private String clientId;

   @Schema(description = "Unique identifier for the inviting user", example = "[inviting-supplier-id]")
   @NotBlank(message = "Inviting Supplier ID is required")
   private String invitingSupplierId;

   @Schema(description = "Unique identifier for the client", example = "[supplier-id]")
   @NotBlank(message = "Supplier ID is required")
   private String supplierId;

   @Schema(description = "Email of the supplier", example = "test@supplier.com")
   @NotBlank(message = "Supplier email is required")
   @Email(message = "Invalid email format")
   private String supplierEmail;

    @Schema(description = "Permission level of user")
    private UserRole userRole;
}
