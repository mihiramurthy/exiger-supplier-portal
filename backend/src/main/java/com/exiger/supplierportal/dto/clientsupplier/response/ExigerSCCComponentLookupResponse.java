package com.exiger.supplierportal.dto.clientsupplier.response;

import java.util.LinkedHashMap;
import java.util.Map;

import com.fasterxml.jackson.annotation.JsonAnyGetter;
import com.fasterxml.jackson.annotation.JsonAnySetter;
import com.fasterxml.jackson.annotation.JsonIgnore;

import lombok.Data;

@Data
public class ExigerSCCComponentLookupResponse {
    @JsonIgnore
    private Map<String, ComponentRecord> components = new LinkedHashMap<>();

    @JsonAnySetter
    public void put(String key, ComponentRecord value) {
        components.put(key, value);
    }

    @JsonAnyGetter
    public Map<String, ComponentRecord> any() {
        return components;
    }

    @Data
    public static class ComponentRecord {
        private String id;
        private Integer version;
        private String stereotypeId;
        private Integer stereotypeVersion;
        private String createdDate;
        private String lastModifiedDate;
        private Attributes attributes;
        private String adjudicationStatusId;
        private String lastAdjudicationDate;
    }

    @Data
    public static class Attributes {
        private String partNumber;
        private String criticality;
        private String description;
        private Integer overallRiskScore;
    }
}
