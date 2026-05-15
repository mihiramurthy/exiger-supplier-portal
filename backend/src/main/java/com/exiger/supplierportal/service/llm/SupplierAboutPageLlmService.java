package com.exiger.supplierportal.service.llm;

import com.exiger.supplierportal.config.EntityResolutionProperties;
import com.exiger.supplierportal.dto.aboutpage.GenerateAboutPageRequest;
import com.exiger.supplierportal.dto.aboutpage.GenerateAboutPageResponse;
import com.exiger.supplierportal.dto.aboutpage.llm.SupplierAboutPageLlmResult;
import com.exiger.supplierportal.dto.scraper.ScrapedPageWithDetails;
import com.exiger.supplierportal.dto.scraper.WebsiteScrapeResult;
import com.exiger.supplierportal.exception.LlmException;
import com.exiger.supplierportal.service.WebScrapingService;
import com.exiger.supplierportal.service.aboutpage.SupplierAboutPageProfilePersistenceService;
import com.exiger.supplierportal.service.entityresolution.EntityResolutionLookupService;
import com.exiger.supplierportal.service.entityresolution.EntityResolutionWebsiteCandidates;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;

/**
 * Orchestrates web scrape, optional Exiger entity resolution lookup, LLM, and optional DB persistence.
 */
@Service
public class SupplierAboutPageLlmService {

    private static final Set<String> CORPORATE_STOP_WORDS = Set.of(
        "and", "the", "llc", "inc", "incorporated", "corp", "corporation", "co", "company",
        "limited", "ltd", "plc", "lp", "llp", "group", "holdings", "holding"
    );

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
        String requestedStartUrl = normalizeBlank(request.getStartUrl());
        String requestedCompanyName = normalizeBlank(request.getCompanyName());
        String startUrl = requestedStartUrl;
        String lookupCompanyName = requestedCompanyName;
        String entityJson = null;
        boolean lookupAttempted = false;
        boolean responseIncluded = false;

        if (startUrl == null) {
            if (requestedCompanyName == null) {
                throw new IllegalArgumentException("Either startUrl or companyName must be provided");
            }
            EntityResolutionWebsiteCandidates websiteCandidates =
                entityResolutionLookupService.resolveWebsiteCandidatesByCompanyName(requestedCompanyName);
            startUrl = selectBestStartUrl(requestedCompanyName, websiteCandidates);
            entityJson = websiteCandidates.rawJson();
            lookupAttempted = true;
            responseIncluded = entityJson != null && !entityJson.isBlank();
        }

        int limit = request.getPageLimit() != null ? request.getPageLimit() : 10;
        WebsiteScrapeResult scrape = webScrapingService.scrapeWebsite(startUrl, limit);

        if (lookupCompanyName == null) {
            lookupCompanyName = LegalNameFromScrapeExtractor.extractPrimaryCompanyName(scrape);
        }

        if (entityJson == null) {
            lookupAttempted = entityResolutionProperties.isConfigured()
                && lookupCompanyName != null
                && !lookupCompanyName.isBlank();
            Optional<String> entityJsonOpt = entityResolutionLookupService.searchEntitiesByCompanyName(lookupCompanyName);
            entityJson = entityJsonOpt.orElse(null);
            responseIncluded = entityJson != null && !entityJson.isBlank();
        }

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
            .startUrl(startUrl)
            .pagesScraped(scrape.getTotalPagesVisited())
            .profile(profile)
            .entityResolutionCompanyNameSearched(lookupCompanyName)
            .entityResolutionLookupAttempted(lookupAttempted)
            .entityResolutionResponseIncluded(responseIncluded)
            .saved(saved)
            .build();
    }

    private String selectBestStartUrl(String companyName, EntityResolutionWebsiteCandidates websiteCandidates) {
        List<String> candidateUrls = websiteCandidates.urls();
        if (candidateUrls == null || candidateUrls.isEmpty()) {
            throw new IllegalArgumentException(
                "Entity resolution returned no candidate website URLs for company name: " + companyName);
        }

        ResolvedUrlCandidate bestCandidate = null;
        for (String candidateUrl : candidateUrls) {
            ResolvedUrlCandidate evaluated = evaluateCandidateUrl(companyName, candidateUrl);
            if (evaluated != null && (bestCandidate == null || evaluated.score() > bestCandidate.score())) {
                bestCandidate = evaluated;
            }
        }

        if (bestCandidate != null) {
            return bestCandidate.url();
        }
        return normalizeCandidateUrl(candidateUrls.get(0));
    }

    private ResolvedUrlCandidate evaluateCandidateUrl(String companyName, String candidateUrl) {
        for (String attemptUrl : candidateAttemptUrls(candidateUrl)) {
            try {
                WebsiteScrapeResult scrape = webScrapingService.scrapeWebsite(attemptUrl, 1);
                if (scrape.getPages() == null || scrape.getPages().isEmpty()) {
                    continue;
                }
                ScrapedPageWithDetails firstPage = scrape.getPages().get(0);
                String extractedName = LegalNameFromScrapeExtractor.extractPrimaryCompanyName(scrape);
                double score = Math.max(
                    companyNameSimilarity(extractedName, companyName),
                    companyNameSimilarity(firstPage.getTitle(), companyName));
                String resolvedUrl = normalizeBlank(firstPage.getPageUrl());
                return new ResolvedUrlCandidate(resolvedUrl != null ? resolvedUrl : attemptUrl, score);
            } catch (Exception ignored) {
                // Try the next candidate URL or protocol variant.
            }
        }
        return null;
    }

    static double companyNameSimilarity(String left, String right) {
        String a = normalizeCompanyName(left);
        String b = normalizeCompanyName(right);
        if (a.isEmpty() || b.isEmpty()) {
            return 0.0;
        }
        if (a.equals(b)) {
            return 1.0;
        }
        if (a.contains(b) || b.contains(a)) {
            return 0.95;
        }

        Set<String> aTokens = meaningfulTokens(a);
        Set<String> bTokens = meaningfulTokens(b);
        if (aTokens.isEmpty() || bTokens.isEmpty()) {
            return 0.0;
        }

        int overlap = 0;
        for (String token : aTokens) {
            if (bTokens.contains(token)) {
                overlap++;
            }
        }
        double dice = (2.0 * overlap) / (aTokens.size() + bTokens.size());

        String aAcronym = acronym(aTokens);
        String bAcronym = acronym(bTokens);
        if (!aAcronym.isEmpty() && aAcronym.equals(bAcronym)) {
            dice = Math.max(dice, 0.9);
        }
        if (matchesAcronymToken(aTokens, bAcronym) || matchesAcronymToken(bTokens, aAcronym)) {
            dice = Math.max(dice, 0.9);
        }
        return dice;
    }

    private static String normalizeCompanyName(String value) {
        if (value == null) {
            return "";
        }
        return value
            .toLowerCase(Locale.ROOT)
            .replace("&", " and ")
            .replaceAll("[^a-z0-9]+", " ")
            .replaceAll("\\s+", " ")
            .trim();
    }

    private static Set<String> meaningfulTokens(String normalized) {
        if (normalized.isBlank()) {
            return Set.of();
        }
        Set<String> tokens = new LinkedHashSet<>();
        for (String token : normalized.split(" ")) {
            if (token.isBlank() || token.length() == 1 || CORPORATE_STOP_WORDS.contains(token)) {
                continue;
            }
            tokens.add(token);
        }
        return tokens;
    }

    private static String acronym(Set<String> tokens) {
        StringBuilder sb = new StringBuilder();
        for (String token : tokens) {
            if (!token.isEmpty()) {
                sb.append(token.charAt(0));
            }
        }
        return sb.toString();
    }

    private static boolean matchesAcronymToken(Set<String> tokens, String acronym) {
        return tokens.size() == 1 && !acronym.isEmpty() && tokens.contains(acronym);
    }

    private static List<String> candidateAttemptUrls(String candidateUrl) {
        String normalized = normalizeBlank(candidateUrl);
        if (normalized == null) {
            return List.of();
        }
        if (normalized.startsWith("http://") || normalized.startsWith("https://")) {
            return List.of(normalized);
        }
        List<String> attempts = new ArrayList<>();
        attempts.add("https://" + normalized);
        attempts.add("http://" + normalized);
        return attempts;
    }

    private static String normalizeCandidateUrl(String candidateUrl) {
        String normalized = normalizeBlank(candidateUrl);
        if (normalized == null) {
            return null;
        }
        if (normalized.startsWith("http://") || normalized.startsWith("https://")) {
            return normalized;
        }
        return "https://" + normalized;
    }

    private static String normalizeBlank(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    private record ResolvedUrlCandidate(String url, double score) {
    }
}
