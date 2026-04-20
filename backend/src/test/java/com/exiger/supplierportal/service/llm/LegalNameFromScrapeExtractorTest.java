package com.exiger.supplierportal.service.llm;

import com.exiger.supplierportal.dto.scraper.ScrapedPageWithDetails;
import com.exiger.supplierportal.dto.scraper.WebsiteScrapeResult;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class LegalNameFromScrapeExtractorTest {

    @Test
    void gsmwincStyleTitle_prefersBrandAfterLastHyphen() {
        String title = "Metal Stamping Manufacturing | Sheet Metal Stamping &amp; Fabrication Company - General Stamping &amp; Metalworks";
        assertEquals("General Stamping & Metalworks", LegalNameFromScrapeExtractor.extractCompanyNameFromPageTitle(title));
    }

    @Test
    void pipeOnlyBrandBeforePage() {
        assertEquals("Microsoft", LegalNameFromScrapeExtractor.extractCompanyNameFromPageTitle("Microsoft | Official Home"));
    }

    @Test
    void acmeDashHome_returnsAcme() {
        assertEquals("Acme", LegalNameFromScrapeExtractor.extractCompanyNameFromPageTitle("Acme - Home"));
    }

    @Test
    void brandPipePageDashHome_returnsBrand() {
        assertEquals("Brand", LegalNameFromScrapeExtractor.extractCompanyNameFromPageTitle("Brand | Page - Home"));
    }

    @Test
    void extractPrimaryCompanyName_usesFirstPageTitle() {
        WebsiteScrapeResult scrape = WebsiteScrapeResult.builder()
            .totalPagesVisited(1)
            .pages(List.of(
                ScrapedPageWithDetails.builder()
                    .pageUrl("https://example.com/")
                    .title("Widgets | Everything - Contoso LLC")
                    .build()))
            .build();
        assertEquals("Contoso LLC", LegalNameFromScrapeExtractor.extractPrimaryCompanyName(scrape));
    }

    @Test
    void emptyTitle_returnsNull() {
        assertNull(LegalNameFromScrapeExtractor.extractCompanyNameFromPageTitle("   "));
        assertNull(LegalNameFromScrapeExtractor.extractCompanyNameFromPageTitle(null));
    }
}
