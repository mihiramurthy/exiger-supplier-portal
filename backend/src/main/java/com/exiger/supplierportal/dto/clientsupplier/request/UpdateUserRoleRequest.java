package com.exiger.supplierportal.dto.clientsupplier.request;

import com.exiger.supplierportal.enums.UserRole;
import lombok.Data;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Request DTO for updating UserAccess and UserAccount attributes.
 * All fields are optional - only provided fields will be updated.
 * Used for admin panel to edit user access and account information.
 */
@Schema(description = "Request DTO for updating UserAccess and UserAccount. All fields are optional.")
@Data
public class UpdateUserRoleRequest {
    
    // UserAccess fields
    @Schema(description = "ID of client-supplier relationship to associate with this access", example = "1")
    private Long clientSupplierId;

    @Schema(description = "Permission level of user", example = "ADMIN")
    private UserRole userRole;

    // UserAccount fields
    @Schema(description = "First name of user", example = "John")
    private String firstName;

    @Schema(description = "Last name of user", example = "Doe")
    private String lastName;
}
