package com.exiger.supplierportal.exception;

public class ProfileNotFoundException extends RuntimeException {

    public ProfileNotFoundException(String supplierId) {
        super("Supplier profile not found for supplierId: " + supplierId);
    }
}
