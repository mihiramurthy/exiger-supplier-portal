package com.exiger.supplierportal.dto.er;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

public class ErApiResponse {

    @Data @JsonIgnoreProperties(ignoreUnknown = true)
    public static class EntitySearchResponse {
        @JsonProperty("queryResponses") private Page<EntityResult> queryResponses;
    }

    @Data @JsonIgnoreProperties(ignoreUnknown = true)
    public static class FamilySearchResponse {
        @JsonProperty("queryResponses") private Page<FamilyResult> queryResponses;
    }

    @Data @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Page<T> {
        @JsonProperty("content") private List<T> content;
    }

    @Data @JsonIgnoreProperties(ignoreUnknown = true)
    public static class EntityResult {
        @JsonProperty("id")                  private String id;
        @JsonProperty("entityName")          private String entityName;
        @JsonProperty("matchScore")          private BigDecimal matchScore;
        @JsonProperty("headquartersAddress") private Address headquartersAddress;
    }

    @Data @JsonIgnoreProperties(ignoreUnknown = true)
    public static class FamilyResult {
        @JsonProperty("familyId")            private String familyId;
        @JsonProperty("familyName")          private String familyName;
        @JsonProperty("matchScore")          private BigDecimal matchScore;
        @JsonProperty("headquartersCountry") private String headquartersCountry;
        @JsonProperty("entityCount")         private Integer entityCount;
    }

    @Data @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Address {
        @JsonProperty("country") private String country;
    }

    @Data
    public static class EntitySearchRequest {
        @JsonProperty("companyName") private String companyName;
        @JsonProperty("address")     private Address address;
    }

    @Data
    public static class FamilySearchRequest {
        @JsonProperty("companyName") private String companyName;
    }
}