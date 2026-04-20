package com.exiger.supplierportal.service.llm;

import com.exiger.supplierportal.config.GeminiProperties;
import com.exiger.supplierportal.exception.LlmException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Google Gemini {@code generateContent} with JSON response MIME type.
 */
@Service
public class GeminiChatClient {

    private final RestClient restClient;
    private final GeminiProperties properties;
    private final ObjectMapper objectMapper;

    public GeminiChatClient(RestClient geminiRestClient, GeminiProperties properties, ObjectMapper objectMapper) {
        this.restClient = geminiRestClient;
        this.properties = properties;
        this.objectMapper = objectMapper;
    }

    public String completeJson(String systemPrompt, String userPrompt) {
        if (properties.getApiKey() == null || properties.getApiKey().isBlank()) {
            throw new LlmException("LLM is not configured: set llm.gemini.api-key (e.g. GEMINI_API_KEY)");
        }

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("systemInstruction", Map.of("parts", List.of(Map.of("text", systemPrompt))));
        body.put("contents", List.of(
            Map.of("role", "user", "parts", List.of(Map.of("text", userPrompt)))
        ));
        body.put("generationConfig", Map.of("responseMimeType", "application/json"));

        String jsonBody;
        try {
            jsonBody = objectMapper.writeValueAsString(body);
        } catch (Exception e) {
            throw new LlmException("Failed to build Gemini request", e);
        }

        String path = "/models/" + properties.getModel() + ":generateContent";
        String uri = UriComponentsBuilder.fromPath(path)
            .queryParam("key", properties.getApiKey())
            .build()
            .toUriString();

        String response;
        try {
            response = restClient.post()
                .uri(uri)
                .contentType(MediaType.APPLICATION_JSON)
                .body(jsonBody)
                .retrieve()
                .body(String.class);
        } catch (RestClientException e) {
            throw new LlmException("Gemini request failed: " + e.getMessage(), e);
        }

        try {
            JsonNode root = objectMapper.readTree(response);
            if (root.hasNonNull("error")) {
                String msg = root.path("error").path("message").asText("Unknown API error");
                throw new LlmException("Gemini API error: " + msg);
            }
            JsonNode candidates = root.path("candidates");
            if (!candidates.isArray() || candidates.isEmpty()) {
                String blockReason = root.path("promptFeedback").path("blockReason").asText("");
                throw new LlmException("Gemini returned no candidates"
                    + (blockReason.isEmpty() ? "" : " (blockReason: " + blockReason + ")"));
            }
            JsonNode parts = candidates.get(0).path("content").path("parts");
            if (!parts.isArray() || parts.isEmpty()) {
                throw new LlmException("Gemini returned empty content parts");
            }
            String text = parts.get(0).path("text").asText(null);
            if (text == null || text.isBlank()) {
                throw new LlmException("Gemini returned empty text");
            }
            return text;
        } catch (LlmException e) {
            throw e;
        } catch (Exception e) {
            throw new LlmException("Failed to parse Gemini response", e);
        }
    }
}
