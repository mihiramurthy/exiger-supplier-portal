package com.exiger.supplierportal.dto.scraper;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Result of a full website scrape: all visited pages with their parsed details and links.
 */
@Schema(description = "Result of scraping a website: list of pages with details and links")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WebsiteScrapeResult {

    @Schema(description = "Number of pages visited")
    private int totalPagesVisited;

    @Schema(description = "One entry per page crawled, with parsed content and links")
    private List<ScrapedPageWithDetails> pages;
}
