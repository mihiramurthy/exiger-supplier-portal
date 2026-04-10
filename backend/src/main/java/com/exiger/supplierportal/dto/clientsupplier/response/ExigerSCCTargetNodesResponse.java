package com.exiger.supplierportal.dto.clientsupplier.response;

import java.util.List;

import lombok.Data;

@Data
public class ExigerSCCTargetNodesResponse {
    private ExigerSCCNodeListResponse.SCCNode sourceNode;
    private List<TargetNodeEdge> targetNodesEdges;
    private String pageToken;

    @Data
    public static class TargetNodeEdge {
        private ExigerSCCNodeListResponse.SCCNode node;
        private EdgeToSource edgeToSource;
    }

    @Data
    public static class EdgeToSource {
        private String edgeId;
        private String sourceNodeId;
        private String targetNodeId;
        private String headId;
        private Object relationshipUnit;
        private Object relationshipValue;
    }
}
