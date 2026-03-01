package com.exiger.supplierportal.dto.scraper;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Basic parsed details from a single page: title, meta, headings, and a short content snippet.
 */
@Schema(description = "Parsed page details: title, meta description, headings, content snippet")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ParsedPageDetails {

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

    @Schema(description = "First portion of visible body text (truncated)")
    private String contentSnippet;
}
