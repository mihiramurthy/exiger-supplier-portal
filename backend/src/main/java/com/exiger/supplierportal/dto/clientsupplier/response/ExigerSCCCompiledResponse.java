package com.exiger.supplierportal.dto.clientsupplier.response;

import java.math.BigDecimal;

import lombok.Data;

@Data
public class ExigerSCCCompiledResponse {
    private String displayName;
    private String createdDate;
    private String lastModifiedDate;
    private String lastAdjudicationDate;
    private String country;
    private String language;
    private String route;
    private String locality;
    private String postCode;
    private String region;
    private String fullAddress;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String criticality;
    private String unit;
    private String buildingNumber;
    private String city;
    private String county;
    private String district;
    private String state;
}
