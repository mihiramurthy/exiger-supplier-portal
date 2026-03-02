package com.exiger.supplierportal.exception;

public class ExigerServiceUnavailableException extends RuntimeException {

    public ExigerServiceUnavailableException(String message) {
        super(message);
    }

    public ExigerServiceUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}