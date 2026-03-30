package com.exiger.supplierportal.dto.clientsupplier.response;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;

import com.fasterxml.jackson.annotation.JsonAnyGetter;
import com.fasterxml.jackson.annotation.JsonAnySetter;
import com.fasterxml.jackson.annotation.JsonIgnore;

import lombok.Data;

@Data
public class ExigerSCCLocationLookupResponse {
    @JsonIgnore
    private Map<String, LocationEnvelope> locations = new LinkedHashMap<>();

    @JsonAnySetter
    public void put(String key, LocationEnvelope value) {
        locations.put(key, value);
    }

    @JsonAnyGetter
    public Map<String, LocationEnvelope> any() {
        return locations;
    }

    @Data
    public static class LocationEnvelope {
        private Location location;
        private UnvalidatedLocationData unvalidatedLocationData;
        private Object mergeSource;
    }

    @Data
    public static class Location {
        private String locationId;
        private Integer version;
        private String entityId;
        private Integer entityVersion;
        private String createdDate;
        private String lastModifiedDate;
        private Map<String, Object> customAttributeData;
        private String companyId;
        private String oneIdIdentifier;
        private String adjudicationStatusId;
        private String thirdPartyId;
        private String criticality;
    }

    @Data
    public static class UnvalidatedLocationData {
        private String locationId;
        private String country;
        private String iso3166Code;
        private String language;
        private String route;
        private String locality;
        private String postCode;
        private String region;
        private String fullAddress;
        private BigDecimal latitude;
        private BigDecimal longitude;
    }
}
