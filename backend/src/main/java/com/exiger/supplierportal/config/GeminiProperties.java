package com.exiger.supplierportal.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Google Gemini Generative Language API (AI Studio). Set {@code llm.gemini.api-key} via env {@code GEMINI_API_KEY}.
 */
@ConfigurationProperties(prefix = "llm.gemini")
public class GeminiProperties {

    private String apiKey = "";
    private String baseUrl = "https://generativelanguage.googleapis.com/v1beta";
    /** Model id for {@code :generateContent}. Use a current stable id (e.g. gemini-2.5-flash); gemini-1.5-flash is not available on v1beta. */
    private String model = "gemini-2.5-flash";
    /** Truncate assembled user prompt (scrape + external JSON) to avoid context overflow */
    private int maxUserPromptChars = 120_000;

    public String getApiKey() {
        return apiKey;
    }

    public void setApiKey(String apiKey) {
        this.apiKey = apiKey;
    }

    public String getBaseUrl() {
        return baseUrl;
    }

    public void setBaseUrl(String baseUrl) {
        this.baseUrl = baseUrl;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public int getMaxUserPromptChars() {
        return maxUserPromptChars;
    }

    public void setMaxUserPromptChars(int maxUserPromptChars) {
        this.maxUserPromptChars = maxUserPromptChars;
    }
}
