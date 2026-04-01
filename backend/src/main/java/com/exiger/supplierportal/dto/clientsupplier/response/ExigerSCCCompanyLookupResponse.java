package com.exiger.supplierportal.dto.clientsupplier.response;

import java.util.LinkedHashMap;
import java.util.Map;

import com.fasterxml.jackson.annotation.JsonAnyGetter;
import com.fasterxml.jackson.annotation.JsonAnySetter;
import com.fasterxml.jackson.annotation.JsonIgnore;

import lombok.Data;

@Data
public class ExigerSCCCompanyLookupResponse {
    @JsonIgnore
    private Map<String, CompanyEnvelope> companies = new LinkedHashMap<>();

    @JsonAnySetter
    public void put(String key, CompanyEnvelope value) {
        companies.put(key, value);
    }

    @JsonAnyGetter
    public Map<String, CompanyEnvelope> any() {
        return companies;
    }

    @Data
    public static class CompanyEnvelope {
        private Company company;
        private UnvalidatedCompanyData unvalidatedCompanyData;
        private Object mergeSource;
    }

    @Data
    public static class Company {
        private String companyId;
        private Integer version;
        private String entityId;
        private Integer entityVersion;
        private String createdDate;
        private String lastModifiedDate;
        private Map<String, Object> customAttributeData;
        private String oneIdIdentifier;
        private String adjudicationStatusId;
        private String thirdPartyId;
    }

    @Data
    public static class UnvalidatedCompanyData {
        private String companyId;
        private String name;
        private String website;
        private String duns;
        private String naics;
        private String cage;
        private String uei;
        private String language;
        private String unit;
        private String buildingNumber;
        private String streetAddress;
        private String city;
        private String county;
        private String district;
        private String state;
        private String postCode;
        private String country;
        private String iso3166Code;
        private String fullAddress;
        private String industryCode;
    }
}
