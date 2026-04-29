package com.exiger.supplierportal.dto.aboutpage.llm.jackson;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.JsonNode;

import java.io.IOException;
import java.util.Locale;

/**
 * Parses LLM boolean fields that may arrive as JSON booleans or strings (e.g. {@code "Yes"}, {@code "no"}).
 */
public class FlexibleBooleanDeserializer extends JsonDeserializer<Boolean> {

    @Override
    public Boolean deserialize(JsonParser p, DeserializationContext ctxt) throws IOException {
        JsonNode node = p.getCodec().readTree(p);
        if (node == null || node.isNull()) {
            return null;
        }
        if (node.isBoolean()) {
            return node.booleanValue();
        }
        if (node.isNumber()) {
            int v = node.intValue();
            if (v == 1) {
                return true;
            }
            if (v == 0) {
                return false;
            }
            return null;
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
            || lower.equals("unknown")
            || lower.equals("—")
            || lower.equals("-")) {
            return null;
        }

        if (lower.equals("true")
            || lower.equals("yes")
            || lower.equals("y")
            || lower.equals("1")) {
            return true;
        }
        if (lower.equals("false")
            || lower.equals("no")
            || lower.equals("n")
            || lower.equals("0")) {
            return false;
        }

        return null;
    }
}
