package com.exiger.supplierportal.dto.aboutpage;

import jakarta.validation.constraints.AssertTrue;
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

    private String startUrl;

    /**
     * Optional override for entity-resolution lookup. When omitted, the lookup name is derived from the scraped homepage title.
     */
    private String companyName;

    /** If omitted, defaults to 10 in the service. */
    @Min(1)
    @Max(100)
    private Integer pageLimit;

    /**
     * Optional JSON string from another system. Shown to the LLM after entity resolution results.
     */
    private String externalSupplierDataJson;

    /** When true, persist profile + legal identity + UBOs for {@link #supplierId} after generation. */
    private Boolean save;

    @AssertTrue(message = "Either startUrl or companyName must be provided")
    public boolean isStartUrlOrCompanyNameProvided() {
        return (startUrl != null && !startUrl.isBlank())
            || (companyName != null && !companyName.isBlank());
    }
}
