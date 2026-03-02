package com.exiger.supplierportal.service.exiger;

import com.exiger.supplierportal.exception.ExigerServiceUnavailableException;
import com.fasterxml.jackson.databind.JsonNode;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ExigerSCCService {

    private final RestTemplate restTemplate;
    private final ExigerAuthService authService;

    @Value("${exiger.api.base-url}")
    private String exigerApiBaseUrl;

    @Value("${exiger.component.base-url:${exiger.api.base-url}}")
    private String exigerComponentBaseUrl;

    @Value("${exiger.company.base-url:${exiger.api.base-url}}")
    private String exigerCompanyBaseUrl;


    public Optional<JsonNode> getComponentByReferenceId(String clientId, String componentReferenceId) {
        String endpoint = getRequiredBaseUrl(exigerComponentBaseUrl) + "/v1/client/" + clientId + "/components/" + componentReferenceId;
        return executeLookup(endpoint, "component").flatMap(response -> extractEntityById(response, componentReferenceId));
    }

    public Optional<JsonNode> getLocationByReferenceId(String clientId, String locationReferenceId) {
        String endpoint = getRequiredBaseUrl(exigerCompanyBaseUrl) + "/v1/client/" + clientId + "/location/" + locationReferenceId;
        return executeLookup(endpoint, "location").flatMap(response -> extractEntityById(response, locationReferenceId));
    }

    public Optional<JsonNode> getCompanyByReferenceId(String clientId, String companyReferenceId) {
        String endpoint = getRequiredBaseUrl(exigerCompanyBaseUrl) + "/v1/client/" + clientId + "/company/" + companyReferenceId;
        return executeLookup(endpoint, "company").flatMap(response -> extractEntityById(response, companyReferenceId));
    }

    private Optional<JsonNode> executeLookup(String endpoint, String dataType) {
        String accessToken = getRequiredAccessToken();
        HttpEntity<Void> request = new HttpEntity<>(buildJsonHeaders(accessToken));

        try {
            ResponseEntity<JsonNode> response = restTemplate.exchange(endpoint, HttpMethod.GET, request, JsonNode.class);
            if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
                return Optional.empty();
            }
            return Optional.of(response.getBody());
        } catch (HttpStatusCodeException ex) {
            if (ex.getStatusCode().is4xxClientError()) {
                return Optional.empty();
            }
            throw new ExigerServiceUnavailableException("Exiger " + dataType + " lookup failed", ex);
        } catch (RestClientException ex) {
            throw new ExigerServiceUnavailableException("Failed to call Exiger " + dataType + " endpoint", ex);
        }
    }

    private Optional<JsonNode> extractEntityById(JsonNode response, String key) {
        if (response == null || key == null || key.isBlank()) {
            return Optional.empty();
        }
        JsonNode value = response.get(key);
        if (value == null || value.isNull()) {
            return Optional.empty();
        }
        return Optional.of(value);
    }

    private HttpHeaders buildJsonHeaders(String accessToken) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setAccept(List.of(MediaType.APPLICATION_JSON));
        return headers;
    }

    private String getRequiredBaseUrl(String baseUrl) {
        String resolvedBaseUrl = (baseUrl == null || baseUrl.isBlank()) ? exigerApiBaseUrl : baseUrl;
        if (resolvedBaseUrl == null || resolvedBaseUrl.isBlank()) {
            throw new IllegalArgumentException("Exiger API base URL is not configured");
        }
        return resolvedBaseUrl;
    }

    private String getRequiredAccessToken() {
        String accessToken = authService.getExigerAuthToken().getAccessToken();
        if (accessToken == null || accessToken.isBlank()) {
            throw new IllegalArgumentException("Exiger auth token is missing");
        }
        return accessToken;
    }
}
