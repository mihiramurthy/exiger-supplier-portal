package com.exiger.supplierportal.enums;

/**
 * Represents the different permission roles a supplier user can have
 * BASE: non-admin user
 * ADMIN: admin user, has access to admin panel
 * INACTIVE: deactivated account, does not have access to view client dashboard
 * SUPERADMIN: super admin user for a supplier company, can edit company details
 * DEACTIVATED: deactivated status, account can no longer be accessed
 */
public enum UserRole {
    BASE, ADMIN, INACTIVE, SUPERADMIN, DEACTIVATED
}
