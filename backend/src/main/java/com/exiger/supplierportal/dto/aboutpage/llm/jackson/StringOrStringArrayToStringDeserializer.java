package com.exiger.supplierportal.dto.aboutpage.llm.jackson;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.JsonNode;

import java.io.IOException;

/**
 * LLMs often return either a single string or a JSON array of strings for the same logical field.
 * Normalizes to one {@link String} (arrays joined with ", ").
 */
public class StringOrStringArrayToStringDeserializer extends JsonDeserializer<String> {

    @Override
    public String deserialize(JsonParser p, DeserializationContext ctxt) throws IOException {
        JsonNode node = p.getCodec().readTree(p);
        return nodeToString(node);
    }

    static String nodeToString(JsonNode node) {
        if (node == null || node.isNull()) {
            return null;
        }
        if (node.isTextual()) {
            return node.asText();
        }
        if (node.isArray()) {
            StringBuilder sb = new StringBuilder();
            for (JsonNode el : node) {
                if (el == null || el.isNull()) {
                    continue;
                }
                if (sb.length() > 0) {
                    sb.append(", ");
                }
                if (el.isTextual()) {
                    sb.append(el.asText());
                } else if (el.isNumber()) {
                    sb.append(el.asText());
                } else {
                    sb.append(el.toString());
                }
            }
            return sb.length() == 0 ? null : sb.toString();
        }
        if (node.isNumber()) {
            return node.asText();
        }
        if (node.isObject()) {
            if (node.hasNonNull("identifierNumber")) {
                return node.get("identifierNumber").asText();
            }
            if (node.hasNonNull("value")) {
                return node.get("value").asText();
            }
            if (node.hasNonNull("name")) {
                return node.get("name").asText();
            }
            return node.toString();
        }
        return node.asText(null);
    }
}
