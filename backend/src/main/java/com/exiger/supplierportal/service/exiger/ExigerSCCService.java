package com.exiger.supplierportal.service.exiger;

import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCCompanyLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCComponentLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCLocationLookupResponse;
import com.exiger.supplierportal.exception.ExigerServiceUnavailableException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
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
    private final ObjectMapper objectMapper;

    @Value("${exiger.api.base-url}")
    private String exigerApiBaseUrl;

    @Value("${exiger.component.base-url:${exiger.api.base-url}}")
    private String exigerComponentBaseUrl;

    @Value("${exiger.company.base-url:${exiger.api.base-url}}")
    private String exigerCompanyBaseUrl;


    public Optional<ExigerSCCComponentLookupResponse> getComponentByReferenceId(String clientId, String componentReferenceId) {
        String endpoint = getRequiredBaseUrl(exigerComponentBaseUrl) + "/v1/client/" + clientId + "/components/" + componentReferenceId;
        return executeLookup(endpoint, "component")
                .flatMap(response -> extractLookupResponse(response, componentReferenceId, ExigerSCCComponentLookupResponse.class));
    }

    public Optional<ExigerSCCLocationLookupResponse> getLocationByReferenceId(String clientId, String locationReferenceId) {
        String endpoint = getRequiredBaseUrl(exigerCompanyBaseUrl) + "/v1/client/" + clientId + "/location/" + locationReferenceId;
        return executeLookup(endpoint, "location")
                .flatMap(response -> extractLookupResponse(response, locationReferenceId, ExigerSCCLocationLookupResponse.class));
    }

    public Optional<ExigerSCCCompanyLookupResponse> getCompanyByReferenceId(String clientId, String companyReferenceId) {
        String endpoint = getRequiredBaseUrl(exigerCompanyBaseUrl) + "/v1/client/" + clientId + "/company/" + companyReferenceId;
        return executeLookup(endpoint, "company")
                .flatMap(response -> extractLookupResponse(response, companyReferenceId, ExigerSCCCompanyLookupResponse.class));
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

    private <T> Optional<T> extractLookupResponse(JsonNode response, String key, Class<T> targetType) {
        if (response == null || key == null || key.isBlank()) {
            return Optional.empty();
        }
        if (!response.has(key) || response.get(key).isNull()) {
            return Optional.empty();
        }

        return Optional.of(objectMapper.convertValue(response, targetType));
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
