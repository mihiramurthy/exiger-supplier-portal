package com.exiger.supplierportal.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class sccService {

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient = HttpClient.newHttpClient();

    @Value("${product.service.url}")
    private String productServiceUrl;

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
}
