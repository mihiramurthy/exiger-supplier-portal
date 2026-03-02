package com.exiger.supplierportal.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.time.Instant;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Data
public class ExigerAuthToken {

    @JsonProperty("access_token")
    private String accessToken;

    @JsonProperty("token_type")
    private String tokenType;

    @JsonProperty("expires_in")
    private long expiresIn;

    @JsonIgnore
    private Instant fetchedAt;

    public boolean isExpired() {
        if (fetchedAt == null) return true;
        return Instant.now().isAfter(fetchedAt.plusSeconds(expiresIn - 60));
    }
}