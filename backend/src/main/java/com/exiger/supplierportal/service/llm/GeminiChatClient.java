package com.exiger.supplierportal.service.llm;

import com.exiger.supplierportal.config.GeminiProperties;
import com.exiger.supplierportal.exception.LlmException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Google Gemini {@code generateContent} with JSON response MIME type.
 */
@Service
public class GeminiChatClient {
    private static final Pattern RETRY_DELAY_SECONDS_PATTERN = Pattern.compile("\"retryDelay\"\\s*:\\s*\"([0-9]+(?:\\.[0-9]+)?)s\"");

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

        String response = invokeWithRetry(uri, jsonBody);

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

    private String invokeWithRetry(String uri, String jsonBody) {
        int attempts = Math.max(1, properties.getRetryMaxAttempts());
        long initialDelayMs = Math.max(0L, properties.getRetryInitialDelayMs());
        long maxDelayMs = Math.max(initialDelayMs, properties.getRetryMaxDelayMs());

        RestClientException lastException = null;
        for (int attempt = 1; attempt <= attempts; attempt++) {
            try {
                return restClient.post()
                    .uri(uri)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(jsonBody)
                    .retrieve()
                    .body(String.class);
            } catch (RestClientResponseException e) {
                lastException = e;
                int statusCode = e.getStatusCode().value();
                if (!isRetryableStatus(statusCode)
                    || isNonRetryableQuota429(e.getResponseBodyAsString())
                    || attempt == attempts) {
                    break;
                }
                sleepQuietly(resolveRetryDelayMs(e.getResponseBodyAsString(), attempt, initialDelayMs, maxDelayMs));
                continue;
            } catch (RestClientException e) {
                lastException = e;
                if (attempt == attempts) {
                    break;
                }
            }

            sleepQuietly(calculateBackoffMs(attempt, initialDelayMs, maxDelayMs));
        }

        if (lastException instanceof RestClientResponseException responseException) {
            String responseBody = responseException.getResponseBodyAsString();
            if (isNonRetryableQuota429(responseBody)) {
                throw new LlmException(
                    "Gemini quota exceeded for this API key/project. "
                        + "The configured model has reached its request quota; wait for quota reset, switch to a different key/project, "
                        + "or upgrade quota. Details: " + responseBody,
                    responseException);
            }
            throw new LlmException(
                "Gemini request failed after "
                    + attempts
                    + " attempts (HTTP "
                    + responseException.getStatusCode().value()
                    + "): "
                    + responseBody,
                responseException);
        }

        throw new LlmException("Gemini request failed after " + attempts + " attempts: "
            + (lastException != null ? lastException.getMessage() : "Unknown error"), lastException);
    }

    private static boolean isRetryableStatus(int statusCode) {
        return statusCode == 429 || statusCode == 503;
    }

    private static boolean isNonRetryableQuota429(String responseBody) {
        if (responseBody == null || responseBody.isBlank()) {
            return false;
        }
        // Hard quota exhaustion: retrying immediately is not useful.
        return responseBody.contains("RESOURCE_EXHAUSTED")
            || responseBody.contains("Quota exceeded for metric")
            || responseBody.contains("GenerateRequestsPerDayPerProjectPerModel-FreeTier");
    }

    private static long parseRetryDelayMs(String responseBody) {
        if (responseBody == null || responseBody.isBlank()) {
            return -1L;
        }
        Matcher matcher = RETRY_DELAY_SECONDS_PATTERN.matcher(responseBody);
        if (!matcher.find()) {
            return -1L;
        }
        try {
            double seconds = Double.parseDouble(matcher.group(1));
            return Math.max(0L, (long) Math.ceil(seconds * 1000.0));
        } catch (NumberFormatException ignored) {
            return -1L;
        }
    }

    private static long resolveRetryDelayMs(String responseBody, int attempt, long initialDelayMs, long maxDelayMs) {
        long apiSuggestedMs = parseRetryDelayMs(responseBody);
        if (apiSuggestedMs > 0) {
            return Math.min(apiSuggestedMs, maxDelayMs);
        }
        return calculateBackoffMs(attempt, initialDelayMs, maxDelayMs);
    }

    private static long calculateBackoffMs(int attempt, long initialDelayMs, long maxDelayMs) {
        long exponent = Math.max(0, attempt - 1);
        long delay = initialDelayMs << Math.min(exponent, 10);
        return Math.min(delay, maxDelayMs);
    }

    private static void sleepQuietly(long delayMs) {
        if (delayMs <= 0) {
            return;
        }
        try {
            Thread.sleep(delayMs);
        } catch (InterruptedException interruptedException) {
            Thread.currentThread().interrupt();
            throw new LlmException("Gemini retry interrupted", interruptedException);
        }
    }
}
