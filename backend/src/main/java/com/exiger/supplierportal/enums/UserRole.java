package com.exiger.supplierportal.enums;

/**
 * Represents the different permission roles a supplier user can have
 * BASE: non-admin user
 * ADMIN: admin user, has access to admin panel
 * DEACTIVATED: deactivated account, does not have access to view client dashboard
 */
public enum UserRole {
    BASE, ADMIN, DEACTIVATED
}
