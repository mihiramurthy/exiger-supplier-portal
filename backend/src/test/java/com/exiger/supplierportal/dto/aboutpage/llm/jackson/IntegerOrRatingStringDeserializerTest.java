package com.exiger.supplierportal.dto.aboutpage.llm.jackson;

import com.exiger.supplierportal.dto.aboutpage.llm.SupplierCriticalityFactorLlmDto;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class IntegerOrRatingStringDeserializerTest {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void deserializesNumericStringRating() throws Exception {
        SupplierCriticalityFactorLlmDto dto = objectMapper.readValue("""
            {"factorName":"Switching cost","rating":"4","rationale":"High effort"}
            """, SupplierCriticalityFactorLlmDto.class);

        assertEquals(4, dto.getRating());
    }

    @Test
    void deserializesSeverityLabelRating() throws Exception {
        SupplierCriticalityFactorLlmDto dto = objectMapper.readValue("""
            {"factorName":"Switching cost","rating":"High","rationale":"High effort"}
            """, SupplierCriticalityFactorLlmDto.class);

        assertEquals(5, dto.getRating());
    }

    @Test
    void unknownSeverityLabelReturnsNull() throws Exception {
        SupplierCriticalityFactorLlmDto dto = objectMapper.readValue("""
            {"factorName":"Switching cost","rating":"Unclear","rationale":"Unknown"}
            """, SupplierCriticalityFactorLlmDto.class);

        assertNull(dto.getRating());
    }
}
