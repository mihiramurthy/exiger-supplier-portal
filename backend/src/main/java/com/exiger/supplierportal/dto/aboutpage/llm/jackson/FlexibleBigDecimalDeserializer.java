package com.exiger.supplierportal.dto.aboutpage.llm.jackson;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.JsonNode;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.Locale;

/**
 * Parses LLM numeric fields that may arrive as JSON numbers or strings (e.g. {@code "100%"}, {@code "72.3"}).
 */
public class FlexibleBigDecimalDeserializer extends JsonDeserializer<BigDecimal> {

    @Override
    public BigDecimal deserialize(JsonParser p, DeserializationContext ctxt) throws IOException {
        JsonNode node = p.getCodec().readTree(p);
        if (node == null || node.isNull()) {
            return null;
        }
        if (node.isNumber()) {
            return node.decimalValue();
        }
        if (!node.isTextual()) {
            return null;
        }

        String raw = node.asText(null);
        if (raw == null) {
            return null;
        }
        String s = raw.trim();
        if (s.isEmpty()) {
            return null;
        }

        String lower = s.toLowerCase(Locale.ROOT);
        if (lower.equals("n/a")
            || lower.equals("na")
            || lower.equals("none")
            || lower.equals("unknown")
            || lower.equals("—")
            || lower.equals("-")) {
            return null;
        }

        if (s.endsWith("%")) {
            s = s.substring(0, s.length() - 1).trim();
        }
        s = s.replace(",", "");

        try {
            return new BigDecimal(s);
        } catch (NumberFormatException ignored) {
            return null;
        }
    }
}
