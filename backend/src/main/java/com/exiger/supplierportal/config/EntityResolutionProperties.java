package com.exiger.supplierportal.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import lombok.Data;

/**
 * Exiger Entity Resolution Lookup API (Basic Auth). Set via {@code ENTITY_RESOLUTION_*} env vars.
 */
@ConfigurationProperties(prefix = "exiger.entity-resolution")
@Data
public class EntityResolutionProperties {

    private String baseUrl = "";
    private String username = "";
    private String password = "";
    /** Min match score for POST /entities/search (0–1). */
    private double minMatchScore = 0.4;
    private double minResolvedWebsiteMatchScore = 0.9;
    private int searchPageSize = 10;
    /**
     * ISO country code for {@code address.country} when no street-level address is available.
     * The lookup API requires {@code address} or {@code fullAddress} in addition to {@code companyName}.
     */
    private String defaultSearchCountry = "US";

    public boolean isConfigured() {
        return baseUrl != null && !baseUrl.isBlank()
            && username != null && !username.isBlank()
            && password != null && !password.isBlank();
    }
}
