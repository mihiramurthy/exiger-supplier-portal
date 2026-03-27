package com.exiger.supplierportal.exception;

/**
 * Custom exception for when a supplier about page profile is not found.
 */
public class ProfileNotFoundException extends RuntimeException {

    public ProfileNotFoundException(Long clientSupplierId) {
        super("Supplier profile not found for clientSupplierId: " + clientSupplierId);
    }

    public ProfileNotFoundException(String supplierId) {
        super("Supplier profile not found for supplierId: " + supplierId);
    }
}
