package com.exiger.supplierportal.client;

import com.exiger.supplierportal.dto.er.ErApiResponse.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class EntityResolutionClient {

    private final RestClient restClient;
    private final String baseUrl;

    public EntityResolutionClient(
            @Value("${er.api.base-url}") String baseUrl,
            @Value("${er.api.username}") String username,
            @Value("${er.api.password}") String password) {
        this.baseUrl = baseUrl;
        String credentials = java.util.Base64.getEncoder()
                .encodeToString((username + ":" + password).getBytes());
        this.restClient = RestClient.builder()
                .defaultHeader("Authorization", "Basic " + credentials)
                .defaultHeader("Content-Type", "application/json")
                .build();
    }

    public EntitySearchResponse searchEntities(EntitySearchRequest request) {
        return restClient.post()
                .uri(baseUrl + "/entities/search?minMatchScore=0.5&page=0&size=5")
                .body(request)
                .retrieve()
                .body(EntitySearchResponse.class);
    }

    public FamilySearchResponse searchFamilies(FamilySearchRequest request) {
        return restClient.post()
                .uri(baseUrl + "/families/search?minMatchScore=0.5&page=0&size=5")
                .body(request)
                .retrieve()
                .body(FamilySearchResponse.class);
    }
}