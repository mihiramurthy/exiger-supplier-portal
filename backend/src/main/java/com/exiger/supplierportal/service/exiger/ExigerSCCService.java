package com.exiger.supplierportal.service.exiger;

import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCCompanyResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCComponentResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCLocationResponse;
import com.exiger.supplierportal.exception.ExigerServiceUnavailableException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service("exigerSccExigerService")
@RequiredArgsConstructor
@Slf4j
public class ExigerSCCService {

    private final RestTemplate restTemplate;
    private final ExigerAuthService authService;
    private final ObjectMapper objectMapper;

    @Value("${exiger.api.base-url}")
    private String exigerApiBaseUrl;

    @Value("${exiger.scc.product-service-url}")
    private String productServiceUrl;

    @Value("${exiger.component.base-url:${exiger.api.base-url}}")
    private String exigerComponentBaseUrl;

    @Value("${exiger.company.base-url:${exiger.api.base-url}}")
    private String exigerCompanyBaseUrl;

    private final HttpClient httpClient = HttpClient.newHttpClient();
    // TODO: This endpoint may not use the same auth service
    // May need to create a separate auth service for SCC if it uses a different token or authentication method
    private final ExigerAuthService exigerAuthService; 



    // Step 1: Get Node IDs for a given clientId
    public ResponseEntity<Map<String, Object>> getNodeId(String clientId) {
        try {
            String url = productServiceUrl + "/v1/client/" + clientId + "/Product";

            Map<String, Object> requestBody = new HashMap<>();
            String jsonBody = objectMapper.writeValueAsString(requestBody);

            // Obtain bearer token for SCC/Product Service calls
            String accessToken = exigerAuthService.getExigerAuthToken().getAccessToken();

            HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + accessToken)
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            @SuppressWarnings("unchecked")
            Map<String, Object> responseBody = objectMapper.readValue(response.body(), Map.class);

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> dataArray = (List<Map<String, Object>>) responseBody.get("data");
            List<Map<String, Object>> nodeIds = new ArrayList<>();

            if (dataArray != null) {
                for (Map<String, Object> item : dataArray) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> node = (Map<String, Object>) item.get("node");
                    if (node != null && node.containsKey("nodeId")) {
                        Map<String, Object> nodeEntry = new HashMap<>();
                        nodeEntry.put("nodeId", node.get("nodeId"));
                        nodeIds.add(nodeEntry);
                    }
                }
            }

            Map<String, Object> result = new HashMap<>();
            result.put("data", nodeIds);

            HttpStatus status = HttpStatus.valueOf(response.statusCode());
            return ResponseEntity.status(status).body(result);
        } catch (Exception exception) {
            log.error("Failed to retrieve node IDs for clientId={}", clientId, exception);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to call Product Service");
            errorResponse.put("message", "An internal error occurred while retrieving node IDs");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }


    
    // Step 2a: Get Reference IDs for given Node IDs
    public List<String> getProductNodeIds(String clientId) {
        String token = exigerAuthService.getExigerAuthToken().getAccessToken();
        String url = productServiceUrl + "/v1/client/" + clientId + "/PRODUCT";

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<String> request = new HttpEntity<>("{}", headers);

        ResponseEntity<JsonNode> response = restTemplate.exchange(
            url,
            HttpMethod.GET,
            request,
            JsonNode.class
        );

        if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
            throw new RuntimeException("Failed to fetch product nodes: " + response.getStatusCode());
        }

        List<String> nodeIds = new ArrayList<>();
        JsonNode data = response.getBody().get("data");

        if (data != null && data.isArray()) {
            for (JsonNode item : data) {
                JsonNode node = item.get("node");
                if (node != null && node.has("nodeId")) {
                    nodeIds.add(node.get("nodeId").asText());
                }
            }
        }

        return nodeIds;
    }

    // Step 2b: Get Reference IDs for given Node IDs
    public List<String> getReferenceIds(String clientId, List<String> nodeIds) {
        String token = exigerAuthService.getExigerAuthToken().getAccessToken();
        List<String> referenceIds = new ArrayList<>();

        for (String nodeId : nodeIds) {
            String url = productServiceUrl + "/v1/client/" + clientId + "/PRODUCT/targetNodes?sourceNodeId=" + nodeId;

            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(token);
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<String> request = new HttpEntity<>("{}", headers);

            ResponseEntity<JsonNode> response = restTemplate.exchange(
                url,
                HttpMethod.GET,
                request,
                JsonNode.class
            );

            if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
                throw new RuntimeException("Failed to fetch target nodes for nodeId: " + nodeId);
            }

            JsonNode targetNodesEdges = response.getBody().get("targetNodesEdges");

            if (targetNodesEdges != null && targetNodesEdges.isArray()) {
                for (JsonNode edge : targetNodesEdges) {
                    JsonNode node = edge.get("node");
                    if (node != null) {
                        String nodeType = node.has("nodeType") ? node.get("nodeType").asText() : "";
                        if (("Company".equalsIgnoreCase(nodeType) || "Component".equalsIgnoreCase(nodeType))
                            && node.hasNonNull("referenceId")) {
                            referenceIds.add(node.get("referenceId").asText());
                        }
                    }
                }
            }
        }

        return referenceIds;
    }



    // Step 3: Get Component/Location/Company details for given Reference IDs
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
            if (ex.getStatusCode() == HttpStatus.NOT_FOUND) {
                return Optional.empty();
            }
            throw new ExigerServiceUnavailableException(
                    "Exiger " + dataType + " lookup failed with status " + ex.getStatusCode(),
                    ex
            );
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
