package com.exiger.supplierportal.dto.clientsupplier.response;

import com.exiger.supplierportal.enums.UserRole;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.time.Instant;

/**
 * DTO specifying the user attributes to return for a row in a client dashboard admin panel
 */
@Schema(description = "Response object for retrieving admin panel-specific user account information")
@Data
public class AdminUserResponse {
    @Schema(description = "Email address of the user", example = "test@client.com")
    private String userEmail;

    @Schema(description = "First name of user", example = "John")
    private String firstName;

    @Schema(description = "Last name of user", example = "Doe")
    private String lastName;

    @Schema(description = "Permission level of user")
    private UserRole userRole;

    @Schema(description = "Date the user account was created")
    private Instant dateAccountCreated;

    @Schema(description = "Date the user account was given access to this client-supplier dashboard")
    private Instant dateAccessCreated;

    @Schema(description = "Date of last update of this user's access to the client-supplier dashboard")
    private Instant dateAccessUpdated;

    @Schema(description = "ID of the UserAccess relationship")
    private Long userAccessId;

    @Schema(description = "ID of the client-supplier relationship the user has access to")
    private Long clientSupplierId;
}
