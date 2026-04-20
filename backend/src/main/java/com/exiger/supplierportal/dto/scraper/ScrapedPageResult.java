package com.exiger.supplierportal.dto.scraper;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Result of scraping a single page: metadata and extracted links.
 */
@Schema(description = "Result of scraping a webpage: page metadata and extracted links")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScrapedPageResult {

    @Schema(description = "URL that was scraped")
    private String pageUrl;

    @Schema(description = "Page title from <title> tag, if present")
    private String pageTitle;

    @Schema(description = "Extracted links considered relevant (e.g. same-host, non-static)")
    private List<ExtractedLink> links;
}
