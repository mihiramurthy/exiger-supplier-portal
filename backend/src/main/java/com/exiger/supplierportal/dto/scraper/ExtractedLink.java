package com.exiger.supplierportal.dto.scraper;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Represents a single link extracted from a scraped page.
 */
@Schema(description = "A link extracted from a scraped webpage")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExtractedLink {

    @Schema(description = "Absolute URL of the link")
    private String url;

    @Schema(description = "Link text (anchor text), may be empty")
    private String text;

    @Schema(description = "Whether the link points to the same host as the scraped page")
    private boolean sameHost;
}
