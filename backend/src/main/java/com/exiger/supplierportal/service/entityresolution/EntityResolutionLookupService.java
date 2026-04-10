package com.exiger.supplierportal.service.entityresolution;

import com.exiger.supplierportal.config.EntityResolutionProperties;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

/**
 * Calls Entity Resolution Lookup {@code POST /entities/search} with Basic Auth.
 */
@Service
public class EntityResolutionLookupService {

    private static final Logger log = LoggerFactory.getLogger(EntityResolutionLookupService.class);

    private final RestClient restClient;
    private final EntityResolutionProperties properties;
    private final ObjectMapper objectMapper;

    public EntityResolutionLookupService(
            @Qualifier("entityResolutionRestClient") RestClient entityResolutionRestClient,
            EntityResolutionProperties properties,
            ObjectMapper objectMapper) {
        this.restClient = entityResolutionRestClient;
        this.properties = properties;
        this.objectMapper = objectMapper;
    }

    /**
     * @return raw JSON response body from the lookup API, or empty if skipped or on failure
     */
    public Optional<String> searchEntitiesByCompanyName(String companyName) {
        if (!properties.isConfigured()) {
            log.debug("Entity resolution not configured (missing base URL or credentials)");
            return Optional.empty();
        }
        if (companyName == null || companyName.isBlank()) {
            return Optional.empty();
        }

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("companyName", companyName.trim());
        // Prod API requires address or fullAddress alongside companyName (companyName-only returns 400).
        Map<String, Object> address = new LinkedHashMap<>();
        String country = properties.getDefaultSearchCountry();
        if (country != null && !country.isBlank()) {
            address.put("country", country.trim());
        }
        if (!address.isEmpty()) {
            body.put("address", address);
        }

        String jsonBody;
        try {
            jsonBody = objectMapper.writeValueAsString(body);
        } catch (Exception e) {
            log.warn("Failed to build entity search body: {}", e.getMessage());
            return Optional.empty();
        }

        String uri = UriComponentsBuilder.fromPath("/entities/search")
            .queryParam("minMatchScore", properties.getMinMatchScore())
            .queryParam("page", 1)
            .queryParam("size", properties.getSearchPageSize())
            .build()
            .toUriString();

        try {
            String response = restClient.post()
                .uri(uri)
                .contentType(MediaType.APPLICATION_JSON)
                .body(jsonBody)
                .retrieve()
                .body(String.class);
            return Optional.ofNullable(response);
        } catch (RestClientException e) {
            log.warn("Entity resolution request failed: {}", e.getMessage());
            return Optional.empty();
        }
    }
}
