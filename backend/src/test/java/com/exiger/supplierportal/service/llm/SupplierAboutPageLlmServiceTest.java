package com.exiger.supplierportal.service.llm;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class SupplierAboutPageLlmServiceTest {

    @Test
    void companyNameSimilarity_matchesEquivalentBusinessNames() {
        double similarity = SupplierAboutPageLlmService.companyNameSimilarity(
            "General Stamping and Metalworks",
            "General Stamping & Metalworks");

        assertEquals(1.0, similarity, 0.0001);
    }

    @Test
    void companyNameSimilarity_matchesExactAcronymToExpandedName() {
        double similarity = SupplierAboutPageLlmService.companyNameSimilarity(
            "GSM Inc",
            "General Stamping & Metalworks");

        assertTrue(similarity >= 0.9);
    }

    @Test
    void companyNameSimilarity_rejectsDifferentCompanies() {
        double similarity = SupplierAboutPageLlmService.companyNameSimilarity(
            "Contoso Holdings",
            "General Stamping & Metalworks");

        assertTrue(similarity < 0.5);
    }
}
