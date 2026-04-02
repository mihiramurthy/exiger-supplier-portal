package com.exiger.supplierportal.service.llm;

import com.exiger.supplierportal.config.GeminiProperties;
import com.exiger.supplierportal.dto.scraper.WebsiteScrapeResult;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;

/**
 * Builds system and user prompts for generating {@link com.exiger.supplierportal.dto.aboutpage.llm.SupplierAboutPageLlmResult}
 * from scraped pages and optional external JSON.
 */
@Component
public class SupplierAboutPagePromptBuilder {

    private static final String SYSTEM_PROMPT = """
        You are a supplier due-diligence assistant. Combine WEBSITE SCRAPE DATA, ENTITY RESOLUTION LOOKUP JSON (Exiger entity matches when present), and optional ADDITIONAL EXTERNAL JSON.
        Prefer authoritative identifiers and names from entity resolution when they align with the website. Produce a single JSON object that matches the schema below; where unknown, use null or omit empty arrays.
        Do not invent registration numbers, DUNS, tax IDs, or sanctions outcomes unless explicitly present in the inputs.
        Arrays should contain objects with the field names exactly as listed. Use camelCase keys.

        Root object fields:
        - templateVersion (string, e.g. "1.0")
        - overallCriticalityTier, overallSupplierRiskTier, recommendedAction, executiveSummary (strings)
        - compositeRiskScore (number or null)
        - legalIdentity: { legalName, dbaNames, registrationNumbers, dunsUei, taxId, countryOfIncorporation, yearEstablished, ownershipType, parentCompany, sanctionsScreeningStatus, adverseMediaScreeningStatus, ultimateBeneficialOwners: [{ ownerName, ownershipPercentage, riskFlags }] }
        - serviceProductClassification: { primaryServiceCategory, subcategory, naicsIndustryCode, strategicSupplierType, soleSource }
        - capabilities: [{ capabilityDomain, description, inHouseOrOutsourced, location, capacityHighlights }]
        - corporateStructureEntries: [{ entityName, jurisdiction, functionRole, ownershipPercentage, riskFlags }]
        - criticalityFactors: [{ factorName, rating, rationale }]
        - domainWeightedScores: [{ domain, weightPercentage, score, weightedTotal }]
        - fourthPartyExposures: [{ category, details }]
        - inherentResidualRisks: [{ riskDomain, inherentRisk, controlStrengthOrControlsPresent, residualRisk }]
        - mitigationPlanItems: [{ riskIdentified, mitigationAction, owner, deadlineDate (yyyy-MM-dd or null), status }]
        - monitoringFrameworks: [{ area, monitoringFrequency, dataSource, owner }]
        - operationalResilienceControls: [{ controlArea, status, evidence, residualRisk }]
        - riskAssessments: [{ riskDomain, areaOrMetric, statusOrData, riskLevel, sourceOrEvidence }]
        - technicalDepths: [{ capabilityName, keySpecs, standardsSystems, redundancyDetails }]

        Respond with JSON only, no markdown fences.
        """;

    private final ObjectMapper objectMapper;
    private final GeminiProperties geminiProperties;

    public SupplierAboutPagePromptBuilder(ObjectMapper objectMapper, GeminiProperties geminiProperties) {
        this.objectMapper = objectMapper;
        this.geminiProperties = geminiProperties;
    }

    public String systemPrompt() {
        return SYSTEM_PROMPT;
    }

    public String buildUserPrompt(
            String supplierId,
            WebsiteScrapeResult scrape,
            String entityResolutionSearchJson,
            String additionalExternalSupplierDataJson) {
        String scrapeJson;
        try {
            scrapeJson = objectMapper.writerWithDefaultPrettyPrinter().writeValueAsString(scrape);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Failed to serialize scrape result", e);
        }

        String entitySection = (entityResolutionSearchJson == null || entityResolutionSearchJson.isBlank())
            ? "(none — lookup skipped or no results)"
            : entityResolutionSearchJson.trim();

        String additionalSection = (additionalExternalSupplierDataJson == null || additionalExternalSupplierDataJson.isBlank())
            ? "(none provided)"
            : additionalExternalSupplierDataJson.trim();

        StringBuilder sb = new StringBuilder();
        sb.append("supplierId: ").append(supplierId).append("\n\n");
        sb.append("=== WEBSITE SCRAPE DATA (JSON) ===\n");
        sb.append(scrapeJson).append("\n\n");
        sb.append("=== ENTITY RESOLUTION LOOKUP (JSON from POST /entities/search; authoritative company matches) ===\n");
        sb.append(entitySection).append("\n\n");
        sb.append("=== ADDITIONAL EXTERNAL SUPPLIER DATA (optional JSON) ===\n");
        sb.append(additionalSection);

        String full = sb.toString();
        int max = geminiProperties.getMaxUserPromptChars();
        if (full.length() > max) {
            return full.substring(0, max) + "\n\n[TRUNCATED: user prompt exceeded maxUserPromptChars=" + max + "]";
        }
        return full;
    }
}
