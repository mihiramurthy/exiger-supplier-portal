package com.exiger.supplierportal.dto.aboutpage;

import com.exiger.supplierportal.dto.aboutpage.llm.SupplierAboutPageLlmResult;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GenerateAboutPageResponse {
    private String supplierId;
    private String startUrl;
    private int pagesScraped;
    private SupplierAboutPageLlmResult profile;

    /** Company name used for entity search, from request override when present or derived from the scraped title. */
    private String entityResolutionCompanyNameSearched;
    /** True when credentials are configured and a non-blank name was used for lookup. */
    private boolean entityResolutionLookupAttempted;
    /** True when the lookup API returned a body (may still be empty matches). */
    private boolean entityResolutionResponseIncluded;
    /** True when profile was written to the database. */
    private boolean saved;
}
