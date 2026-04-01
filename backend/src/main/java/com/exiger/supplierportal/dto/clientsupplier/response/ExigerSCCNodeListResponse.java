package com.exiger.supplierportal.dto.clientsupplier.response;

import java.util.List;

import lombok.Data;

@Data
public class ExigerSCCNodeListResponse {
    private List<NodeListItem> data;
    private String pageToken;
    private Integer totalCount;

    @Data
    public static class NodeListItem {
        private SCCNode node;
        private ProductCategory productCategory;
        private Aggregations aggregations;
    }

    @Data
    public static class SCCNode {
        private String nodeId;
        private String bomIndex;
        private String nodeType;
        private String referenceId;
        private String headId;
        private Object validation;
    }

    @Data
    public static class ProductCategory {
        private String productCategoryId;
        private String displayName;
        private String categoryIndex;
    }

    @Data
    public static class Aggregations {
        private String nodeId;
        private Integer componentCount;
        private Integer companyCount;
        private Integer materialCount;
        private Integer materialComponentCount;
    }
}
