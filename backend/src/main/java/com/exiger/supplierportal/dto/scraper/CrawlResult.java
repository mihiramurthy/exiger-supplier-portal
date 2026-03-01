package com.exiger.supplierportal.dto.scraper;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Result of a recursive crawl: one scraped page result per visited URL,
 * up to the configured max depth. Only same-host links are followed.
 */
@Schema(description = "Result of a recursive crawl: pages visited and their extracted links")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CrawlResult {

    @Schema(description = "Maximum depth used for the crawl (0 = start page only)")
    private int maxDepth;

    @Schema(description = "Number of pages visited")
    private int totalPagesVisited;

    @Schema(description = "One entry per page crawled, in visit order")
    private List<ScrapedPageResult> pages;
}
