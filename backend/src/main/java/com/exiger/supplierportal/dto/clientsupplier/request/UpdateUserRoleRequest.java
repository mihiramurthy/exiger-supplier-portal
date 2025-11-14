package com.exiger.supplierportal.dto.clientsupplier.request;

import com.exiger.supplierportal.enums.UserRole;
import lombok.Data;
import io.swagger.v3.oas.annotations.media.Schema;


/**
 * Request body for updating UserRole for a UserAccess row
 */
@Schema(description = "UserRole update DTO, for changing permissions of a UserAccess Row")
@Data
public class UpdateUserRoleRequest {
    private UserRole userRole;
}
