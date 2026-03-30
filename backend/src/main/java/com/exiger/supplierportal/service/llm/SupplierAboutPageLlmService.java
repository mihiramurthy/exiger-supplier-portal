package com.exiger.supplierportal.service.llm;

import com.exiger.supplierportal.dto.aboutpage.GenerateAboutPageRequest;
import com.exiger.supplierportal.dto.aboutpage.GenerateAboutPageResponse;
import com.exiger.supplierportal.dto.aboutpage.llm.SupplierAboutPageLlmResult;
import com.exiger.supplierportal.dto.scraper.WebsiteScrapeResult;
import com.exiger.supplierportal.exception.LlmException;
import com.exiger.supplierportal.service.WebScrapingService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

/**
 * Orchestrates web scrape + LLM to produce a {@link SupplierAboutPageLlmResult} aligned with about-page entities.
 */
@Service
public class SupplierAboutPageLlmService {

    private final WebScrapingService webScrapingService;
    private final GeminiChatClient geminiChatClient;
    private final SupplierAboutPagePromptBuilder promptBuilder;
    private final ObjectMapper objectMapper;

    public SupplierAboutPageLlmService(
            WebScrapingService webScrapingService,
            GeminiChatClient geminiChatClient,
            SupplierAboutPagePromptBuilder promptBuilder,
            ObjectMapper objectMapper) {
        this.webScrapingService = webScrapingService;
        this.geminiChatClient = geminiChatClient;
        this.promptBuilder = promptBuilder;
        this.objectMapper = objectMapper;
    }

    public GenerateAboutPageResponse generate(GenerateAboutPageRequest request) {
        int limit = request.getPageLimit() != null ? request.getPageLimit() : 10;
        WebsiteScrapeResult scrape = webScrapingService.scrapeWebsite(request.getStartUrl(), limit);

        String userPrompt = promptBuilder.buildUserPrompt(
            request.getSupplierId(),
            scrape,
            request.getExternalSupplierDataJson());

        String json = geminiChatClient.completeJson(promptBuilder.systemPrompt(), userPrompt);

        SupplierAboutPageLlmResult profile;
        try {
            profile = objectMapper.readValue(json, SupplierAboutPageLlmResult.class);
        } catch (Exception e) {
            throw new LlmException("Failed to parse LLM JSON into profile: " + e.getMessage(), e);
        }

        return GenerateAboutPageResponse.builder()
            .supplierId(request.getSupplierId())
            .startUrl(request.getStartUrl())
            .pagesScraped(scrape.getTotalPagesVisited())
            .profile(profile)
            .build();
    }
}
