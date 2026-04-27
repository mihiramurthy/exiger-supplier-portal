package com.exiger.supplierportal.exception;

/**
 * Exception thrown when web scraping fails (e.g. fetch error, invalid URL, parse error).
 */
public class WebScrapingException extends RuntimeException {

    public WebScrapingException(String message) {
        super(message);
    }

    public WebScrapingException(String message, Throwable cause) {
        super(message, cause);
    }
}
