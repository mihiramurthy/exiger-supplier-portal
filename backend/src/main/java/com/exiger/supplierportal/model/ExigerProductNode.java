package com.exiger.supplierportal.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class ExigerProductNode {

    @JsonProperty("nodeId")
    private String nodeId;

    @JsonProperty("nodeType")
    private String nodeType;

    @JsonProperty("referenceId")
    private String referenceId;

    @JsonProperty("headId")
    private String headId;
}