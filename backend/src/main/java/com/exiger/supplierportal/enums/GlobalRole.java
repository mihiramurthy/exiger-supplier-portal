package com.exiger.supplierportal.enums;

/**
 * Represents account-level roles that apply across all relationships.
 * DEFAULT: normal account-level access with no elevated privileges.
 * GLOBAL_ADMIN: can administer all client-supplier relationships assigned to the user.
 * DEACTIVATED: account is globally deactivated and should not have active access.
 */
public enum GlobalRole {
    DEFAULT,
    GLOBAL_ADMIN,
    DEACTIVATED;

    public static GlobalRole normalize(GlobalRole globalRole) {
        return globalRole == null ? DEFAULT : globalRole;
    }
}
