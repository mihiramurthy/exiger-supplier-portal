package com.exiger.supplierportal.dto.clientsupplier.response;

import com.exiger.supplierportal.enums.GlobalRole;
import com.exiger.supplierportal.enums.SupplierStatus;
import com.exiger.supplierportal.enums.UserRole;
import lombok.Data;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Response DTO for user permissions including client-supplier relationship details.
 * Contains information about a user's access to a specific client-supplier relationship.
 */
@Schema(description = "Response object containing user permission details with client-supplier relationship information")
@Data
public class UserPermissionResponse {
    @Schema(description = "ID of the UserAccess object")
    private Long id;

    @Schema(description = "ID of client-supplier relationship")
    private Long clientSupplierId;

    @Schema(description = "Unique identifier for the client", example = "demo-client")
    private String clientId;

    @Schema(description = "Name of client company", example = "Demo Client Co")
    private String clientName;

    @Schema(description = "Unique identifier for the supplier", example = "supplier-123")
    private String supplierId;

    @Schema(description = "Name of supplier company", example = "Demo Supplier Co")
    private String supplierName;

    @Schema(description = "Status of the Client-Supplier relationship", example = "ONBOARDING")
    private SupplierStatus supplierStatus;

    @Schema(description = "Email address of the user", example = "user@example.com")
    private String userEmail;

    @Schema(description = "Permission level/role of the user", example = "ADMIN")
    private UserRole userRole;

    @Schema(description = "Account-level global role", example = "GLOBAL_ADMIN")
    private GlobalRole globalRole;
}

