package com.exiger.supplierportal.dto.clientsupplier.request;

import com.exiger.supplierportal.enums.GlobalRole;
import com.exiger.supplierportal.enums.UserRole;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * DTO for receiving data needed to invite a new suppplier email from an admin user's dashboard.
 * Requires client and supplier id that new invitee is being added to 
 * as well as the invitee's email and inviter's email, as well as the new invitee's user role.
 */
@Schema(description = "Request object containing data to send to OneExiger to send an email invitation for a supplier")
@Data
public class AdminInviteRequest {
    @Schema(description = "Unique identifier for the client", example = "[client-id]")
    @NotBlank(message = "Client ID is required")
    private String clientId;

    @Schema(description = "Unique identifier for the supplier to be invited", example = "[supplier-id]")
    @NotBlank(message = "Supplier ID is required")
    private String supplierId;

    @Schema(description = "Email of the supplier that is inviting a new user", example = "test@supplier.com")
    @NotBlank(message = "Inviter supplier email is required")
    @Email(message = "Invalid email format")
    private String inviterEmail;

    @Schema(description = "Email of the supplier that is being invited", example = "test@supplier.com")
    @NotBlank(message = "Invitee supplier email is required")
    @Email(message = "Invalid email format")
    private String inviteeEmail;

    @Schema(description = "Permission level of user")
    @NotNull
    private UserRole userRole;

    @Schema(description = "Optional account-level global role", example = "GLOBAL_ADMIN")
    private GlobalRole globalRole;
}
