package com.exiger.supplierportal.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Exiger Entity Resolution Lookup API (Basic Auth). Set via {@code ENTITY_RESOLUTION_*} env vars.
 */
@ConfigurationProperties(prefix = "exiger.entity-resolution")
public class EntityResolutionProperties {

    private String baseUrl = "";
    private String username = "";
    private String password = "";
    /** Min match score for POST /entities/search (0–1). */
    private double minMatchScore = 0.4;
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

    public String getBaseUrl() {
        return baseUrl;
    }

    public void setBaseUrl(String baseUrl) {
        this.baseUrl = baseUrl;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public double getMinMatchScore() {
        return minMatchScore;
    }

    public void setMinMatchScore(double minMatchScore) {
        this.minMatchScore = minMatchScore;
    }

    public int getSearchPageSize() {
        return searchPageSize;
    }

    public void setSearchPageSize(int searchPageSize) {
        this.searchPageSize = searchPageSize;
    }

    public String getDefaultSearchCountry() {
        return defaultSearchCountry;
    }

    public void setDefaultSearchCountry(String defaultSearchCountry) {
        this.defaultSearchCountry = defaultSearchCountry;
    }
}
