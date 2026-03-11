package com.exiger.supplierportal.service.exiger;

import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCCompanyResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCComponentResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCLocationResponse;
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


    public Optional<ExigerSCCComponentResponse> getComponentByReferenceId(String clientId, String componentReferenceId) {
        String endpoint = getRequiredBaseUrl(exigerComponentBaseUrl) + "/v1/client/" + clientId + "/components/" + componentReferenceId;
        return executeLookup(endpoint, "component")
                .flatMap(response -> extractEntityById(response, componentReferenceId, "component", ExigerSCCComponentResponse.class));
    }

    public Optional<ExigerSCCLocationResponse> getLocationByReferenceId(String clientId, String locationReferenceId) {
        String endpoint = getRequiredBaseUrl(exigerCompanyBaseUrl) + "/v1/client/" + clientId + "/location/" + locationReferenceId;
        return executeLookup(endpoint, "location")
                .flatMap(response -> extractEntityById(response, locationReferenceId, "location", ExigerSCCLocationResponse.class));
    }

    public Optional<ExigerSCCCompanyResponse> getCompanyByReferenceId(String clientId, String companyReferenceId) {
        String endpoint = getRequiredBaseUrl(exigerCompanyBaseUrl) + "/v1/client/" + clientId + "/company/" + companyReferenceId;
        return executeLookup(endpoint, "company")
                .flatMap(response -> extractEntityById(response, companyReferenceId, "company", ExigerSCCCompanyResponse.class));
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

    private <T> Optional<T> extractEntityById(JsonNode response, String key, String entityNodeName, Class<T> targetType) {
        if (response == null || key == null || key.isBlank()) {
            return Optional.empty();
        }
        JsonNode value = response.get(key);
        if (value == null || value.isNull()) {
            return Optional.empty();
        }

        JsonNode entityNode = value.has(entityNodeName) ? value.get(entityNodeName) : value;
        if (entityNode == null || entityNode.isNull()) {
            return Optional.empty();
        }

        return Optional.of(objectMapper.convertValue(entityNode, targetType));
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
