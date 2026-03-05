package com.exiger.supplierportal.service;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.List;

@Service
public class ExigerSCCService {

    @Value("${exiger.scc.product-service-url}")
    private String productServiceUrl;

    private final RestTemplate restTemplate;
    private final ExigerAuthService exigerAuthService;

    public ExigerSCCService(RestTemplate restTemplate, ExigerAuthService exigerAuthService) {
        this.restTemplate = restTemplate;
        this.exigerAuthService = exigerAuthService;
    }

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