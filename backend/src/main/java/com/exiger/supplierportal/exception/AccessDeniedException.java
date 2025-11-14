package com.exiger.supplierportal.exception;

/**
 * Custom exception for API user role requirement failures
 * Thrown when endpont expects user to be ADMIN, but is not
 */
public class AccessDeniedException extends RuntimeException {
    public AccessDeniedException(String message) {
        super(message);
    }
}
