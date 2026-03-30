package com.exiger.supplierportal.dto.aboutpage;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * Request to generate a supplier about-page profile from scraped site content plus optional external API JSON.
 */
@Data
public class GenerateAboutPageRequest {

    @NotBlank
    private String supplierId;

    @NotBlank
    private String startUrl;

    /** If omitted, defaults to 10 in the service. */
    @Min(1)
    @Max(100)
    private Integer pageLimit;

    /**
     * Optional JSON string from another system (e.g. Exiger API). Merged with scrape data by the LLM.
     */
    private String externalSupplierDataJson;
}
