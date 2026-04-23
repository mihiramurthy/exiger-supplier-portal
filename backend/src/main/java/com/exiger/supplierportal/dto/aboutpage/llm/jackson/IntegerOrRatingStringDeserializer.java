package com.exiger.supplierportal.dto.aboutpage.llm.jackson;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.JsonNode;

import java.io.IOException;
import java.util.Locale;

/**
 * Accepts integer-like values or common severity labels and normalizes them to a 1-5 rating scale.
 */
public class IntegerOrRatingStringDeserializer extends JsonDeserializer<Integer> {

    @Override
    public Integer deserialize(JsonParser p, DeserializationContext ctxt) throws IOException {
        JsonNode node = p.getCodec().readTree(p);
        if (node == null || node.isNull()) {
            return null;
        }
        if (node.isInt() || node.isLong()) {
            return node.intValue();
        }
        if (node.isNumber()) {
            return (int) Math.round(node.doubleValue());
        }

        String text = node.asText(null);
        if (text == null || text.isBlank()) {
            return null;
        }

        String normalized = text.trim().toLowerCase(Locale.ROOT);
        try {
            return Integer.parseInt(normalized);
        } catch (NumberFormatException ignored) {
            // Fall through to label mapping.
        }

        return switch (normalized) {
            case "very low" -> 1;
            case "low" -> 2;
            case "medium", "moderate" -> 3;
            case "medium high" -> 4;
            case "high" -> 5;
            case "very high", "critical" -> 5;
            default -> null;
        };
    }
}
