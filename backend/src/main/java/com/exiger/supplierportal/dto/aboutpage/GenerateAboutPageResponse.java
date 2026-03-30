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
}
