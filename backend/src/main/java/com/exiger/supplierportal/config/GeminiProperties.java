package com.exiger.supplierportal.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import lombok.Data;

/**
 * Google Gemini Generative Language API (AI Studio). Set {@code llm.gemini.api-key} via env {@code GEMINI_API_KEY}.
 */
@ConfigurationProperties(prefix = "llm.gemini")
@Data
public class GeminiProperties {

    private String apiKey = "";
    private String baseUrl = "https://generativelanguage.googleapis.com/v1beta";
    /** Model id for {@code :generateContent}. Use a current stable id (e.g. gemini-2.5-flash); gemini-1.5-flash is not available on v1beta. */
    private String model = "gemini-2.5-flash";
    /** Truncate assembled user prompt (scrape + external JSON) to avoid context overflow */
    private int maxUserPromptChars = 120_000;
    /** Retry count for transient Gemini errors (429/503). */
    private int retryMaxAttempts = 4;
    /** Initial backoff for transient Gemini errors. */
    private long retryInitialDelayMs = 1000L;
    /** Max backoff between retry attempts. */
    private long retryMaxDelayMs = 8000L;
}
