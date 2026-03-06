package com.exiger.supplierportal.dto.scraper;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * One page from a website scrape: URL, parsed content (title, meta, headings, snippet), and links found on the page.
 */
@Schema(description = "A scraped page with full parsed details and its links")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScrapedPageWithDetails {

    @Schema(description = "Page URL")
    private String pageUrl;

    @Schema(description = "Content of <title>")
    private String title;

    @Schema(description = "Content of <meta name=\"description\"> if present")
    private String metaDescription;

    @Schema(description = "Text of all <h1> elements in order")
    private List<String> h1Headings;

    @Schema(description = "Text of all <h2> elements in order")
    private List<String> h2Headings;

    @Schema(description = "First portion of main content (truncated for display)")
    private String contentSnippet;

    @Schema(description = "Full main-content text (not truncated); may be large")
    private String contentFull;

    @Schema(description = "Links extracted from this page (same-host, non-static)")
    private List<ExtractedLink> links;
}
