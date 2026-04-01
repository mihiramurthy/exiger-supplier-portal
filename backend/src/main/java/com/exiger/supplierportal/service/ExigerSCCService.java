package com.exiger.supplierportal.service;

import com.exiger.supplierportal.service.exiger.ExigerAuthService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service("exigerSCCProductService")
@RequiredArgsConstructor
public class ExigerSCCService {

    @Value("${exiger.scc.product-service-url}")
    private String productServiceUrl;

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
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

            HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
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
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to call Product Service");
            errorResponse.put("message", exception.getMessage());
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
                        if (nodeType.equals("Company") || nodeType.equals("Component")) {
                            referenceIds.add(node.get("referenceId").asText());
                        }
                    }
                }
            }
        }

        return referenceIds;
    }

    

}