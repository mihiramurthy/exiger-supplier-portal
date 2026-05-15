package com.exiger.supplierportal.dto.aboutpage.llm.jackson;

import com.exiger.supplierportal.dto.aboutpage.llm.SupplierLegalIdentityLlmDto;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class StringOrStringArrayToStringDeserializerTest {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void deserializesIdentifierObjectForDunsUei() throws Exception {
        String json = """
            {
              "dunsUei": {
                "authority": "DUNS",
                "identifierNumber": "07-930-4972"
              }
            }
            """;

        SupplierLegalIdentityLlmDto dto = objectMapper.readValue(json, SupplierLegalIdentityLlmDto.class);

        assertEquals("07-930-4972", dto.getDunsUei());
    }
}
