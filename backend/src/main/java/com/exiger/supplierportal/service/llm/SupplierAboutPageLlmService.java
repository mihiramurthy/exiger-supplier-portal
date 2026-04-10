package com.exiger.supplierportal.service.llm;

import com.exiger.supplierportal.config.EntityResolutionProperties;
import com.exiger.supplierportal.dto.aboutpage.GenerateAboutPageRequest;
import com.exiger.supplierportal.dto.aboutpage.GenerateAboutPageResponse;
import com.exiger.supplierportal.dto.aboutpage.llm.SupplierAboutPageLlmResult;
import com.exiger.supplierportal.dto.scraper.WebsiteScrapeResult;
import com.exiger.supplierportal.exception.LlmException;
import com.exiger.supplierportal.service.WebScrapingService;
import com.exiger.supplierportal.service.aboutpage.SupplierAboutPageProfilePersistenceService;
import com.exiger.supplierportal.service.entityresolution.EntityResolutionLookupService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.util.Optional;

/**
 * Orchestrates web scrape, optional Exiger entity resolution lookup (company name from homepage {@code <title>} via {@link LegalNameFromScrapeExtractor}), LLM, and optional DB persistence.
 */
@Service
public class SupplierAboutPageLlmService {

    private final WebScrapingService webScrapingService;
    private final GeminiChatClient geminiChatClient;
    private final SupplierAboutPagePromptBuilder promptBuilder;
    private final ObjectMapper objectMapper;
    private final EntityResolutionLookupService entityResolutionLookupService;
    private final EntityResolutionProperties entityResolutionProperties;
    private final SupplierAboutPageProfilePersistenceService profilePersistenceService;

    public SupplierAboutPageLlmService(
            WebScrapingService webScrapingService,
            GeminiChatClient geminiChatClient,
            SupplierAboutPagePromptBuilder promptBuilder,
            ObjectMapper objectMapper,
            EntityResolutionLookupService entityResolutionLookupService,
            EntityResolutionProperties entityResolutionProperties,
            SupplierAboutPageProfilePersistenceService profilePersistenceService) {
        this.webScrapingService = webScrapingService;
        this.geminiChatClient = geminiChatClient;
        this.promptBuilder = promptBuilder;
        this.objectMapper = objectMapper;
        this.entityResolutionLookupService = entityResolutionLookupService;
        this.entityResolutionProperties = entityResolutionProperties;
        this.profilePersistenceService = profilePersistenceService;
    }

    public GenerateAboutPageResponse generate(GenerateAboutPageRequest request) {
        int limit = request.getPageLimit() != null ? request.getPageLimit() : 10;
        WebsiteScrapeResult scrape = webScrapingService.scrapeWebsite(request.getStartUrl(), limit);

        String legalName = LegalNameFromScrapeExtractor.extractPrimaryCompanyName(scrape);
        boolean lookupAttempted = entityResolutionProperties.isConfigured()
            && legalName != null
            && !legalName.isBlank();
        Optional<String> entityJsonOpt = entityResolutionLookupService.searchEntitiesByCompanyName(legalName);
        String entityJson = entityJsonOpt.orElse(null);
        boolean responseIncluded = entityJson != null && !entityJson.isBlank();

        String userPrompt = promptBuilder.buildUserPrompt(
            request.getSupplierId(),
            scrape,
            entityJson,
            request.getExternalSupplierDataJson());

        String json = geminiChatClient.completeJson(promptBuilder.systemPrompt(), userPrompt);

        SupplierAboutPageLlmResult profile;
        try {
            profile = objectMapper.readValue(json, SupplierAboutPageLlmResult.class);
        } catch (Exception e) {
            throw new LlmException("Failed to parse LLM JSON into profile: " + e.getMessage(), e);
        }

        boolean saved = false;
        if (Boolean.TRUE.equals(request.getSave())) {
            profilePersistenceService.saveFromLlmResult(request.getSupplierId(), profile);
            saved = true;
        }

        return GenerateAboutPageResponse.builder()
            .supplierId(request.getSupplierId())
            .startUrl(request.getStartUrl())
            .pagesScraped(scrape.getTotalPagesVisited())
            .profile(profile)
            .entityResolutionCompanyNameSearched(legalName)
            .entityResolutionLookupAttempted(lookupAttempted)
            .entityResolutionResponseIncluded(responseIncluded)
            .saved(saved)
            .build();
    }
}
