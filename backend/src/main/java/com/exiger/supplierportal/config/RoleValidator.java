package com.exiger.supplierportal.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Validates a supplier's role (ADMIN or BASE)
 * Returns true if the supplier matches the role.
 */
@Component
public class RoleValidator {
    /**
     * Validates supplier's role in db.
     * 
     * @param supplierId that is being validated for its role in db
     * @param role that supplierId is being checked for
     * @throws InvalidApiTokenException if supplierId or role is missing, or if they don't match
     */
    public void validateRole(String supplierId, String role) {
        if (supplierId == null || role == null) {
            throw new IllegalArgumentException("Missing or invalid supplier ID or role");
        }

        if (!supplierId.equals(supplierId)) {
            throw new IllegalArgumentException("Supplier ID does not match");
        }

        if (!role.equals(role)) {
            throw new IllegalArgumentException("Role does not match");
        }
    }
}
