package com.exiger.supplierportal.enums;

/**
 * Represents account-level roles that apply across all relationships.
 * SUPER_ADMIN: can administer all client-supplier relationships assigned to the user.
 * DEACTIVATED: account is globally deactivated and should not have active access.
 */
public enum GlobalRole {
    SUPER_ADMIN,
    DEACTIVATED
}