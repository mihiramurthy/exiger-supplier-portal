package com.exiger.supplierportal.dto.external.questionnaire.serialization;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.core.JsonToken;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.JsonMappingException;

import java.io.IOException;

/**
 * Accepts JSON string or number for {@code clientId} so the external contract matches Exiger payloads.
 */
public class ClientIdJsonDeserializer extends JsonDeserializer<String> {

    @Override
    public String deserialize(JsonParser p, DeserializationContext ctxt) throws IOException {
        JsonToken t = p.currentToken();
        if (t == JsonToken.VALUE_NUMBER_INT || t == JsonToken.VALUE_NUMBER_FLOAT) {
            return p.getNumberValue().toString();
        }
        if (t == JsonToken.VALUE_STRING) {
            return p.getValueAsString();
        }
        if (t == JsonToken.VALUE_NULL) {
            return null;
        }
        throw JsonMappingException.from(p, "clientId must be a string or number");
    }
}
