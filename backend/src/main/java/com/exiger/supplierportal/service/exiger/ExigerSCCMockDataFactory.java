package com.exiger.supplierportal.service.exiger;

import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCCompanyLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCComponentLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCLocationLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCNodeListResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCTargetNodesResponse;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Component
public class ExigerSCCMockDataFactory {
    private static final List<MockProductSeed> MOCK_PRODUCTS = List.of(
            new MockProductSeed(
                    "sdx_prd_1f1cab2d_4173_40cb_8a3a_2118e291262b",
                    "sdx_cmpnt_g6qqjs096jp63aom0upfi4qb8g",
                    "sdx_loc_5f289f47_f3e1_423b_8c0d_e865385bf3a4",
                    "sdx_cmpny_4d8dc789_fcdb_4bac_95c7_640736af3dfa",
                    "sdx_prd_175b7b1a_fdef_4ddc_8058_1fd69bfe867f",
                    "Trucks & Vans",
                    0,
                    1,
                    0,
                    0,
                    "940001",
                    "Ford Maverick",
                    "LOW",
                    0,
                    "2026-02-05T14:17:40.103681Z",
                    "2026-02-05T14:17:40.103681Z",
                    "2026-02-05T14:17:40.103681Z",
                    "Ford",
                    "https://www.ford.com",
                    "Tokyo",
                    "Japan",
                    new BigDecimal("35.6895"),
                    new BigDecimal("139.6917"),
                    "en"
            ),
            new MockProductSeed(
                    "sdx_prd_305c7c7b_07d3_42b5_a532_ad89bf63e535",
                    "sdx_cmpnt_10kt1hmt05l12pg3i1msb5au8c",
                    "sdx_loc_7b6ae99a_9d55_4acd_a38e_01d0f01d2c01",
                    "sdx_cmpny_7a9f50fd_ee79_4e60_998e_b65d4b1af501",
                    "sdx_prd_0cc68db7_a988_401f_8fdc_dfc865f8770e",
                    "Electric & Hybrid",
                    31,
                    18,
                    0,
                    0,
                    "EH-305C",
                    "Ford F-150 Lightning Battery Pack",
                    "MEDIUM",
                    18,
                    "2026-02-05T14:18:10.000000Z",
                    "2026-02-05T14:18:10.000000Z",
                    "2026-02-05T14:18:10.000000Z",
                    "Ford Werke",
                    "https://www.ford.de",
                    "Cologne",
                    "Germany",
                    new BigDecimal("50.9375"),
                    new BigDecimal("6.9603"),
                    "de"
            ),
            new MockProductSeed(
                    "sdx_prd_c239923a_f259_43c7_b668_37eb622f0ea1",
                    "sdx_cmpnt_dm77ciptp721a5is268f1q113g",
                    "sdx_loc_834f7eb1_53bb_4f15_994a_0d3cbf309991",
                    "sdx_cmpny_0d1d7c0b_61ab_4945_8dd5_e1bbfbc50991",
                    "sdx_prd_3dd22158_dd9a_4724_9e9f_e66163adc4e8",
                    "SUVs & Cars",
                    10,
                    8,
                    0,
                    0,
                    "SUV-2399",
                    "Ford Bronco Sport",
                    "HIGH",
                    27,
                    "2026-02-05T14:18:30.000000Z",
                    "2026-02-05T14:18:30.000000Z",
                    "2026-02-05T14:18:30.000000Z",
                    "Ford Hermosillo",
                    "https://www.ford.mx",
                    "Hermosillo",
                    "Mexico",
                    new BigDecimal("29.0729"),
                    new BigDecimal("-110.9559"),
                    "es"
            )
    );

    public ExigerSCCNodeListResponse buildProductNodes(String clientId) {
        ExigerSCCNodeListResponse response = new ExigerSCCNodeListResponse();
        response.setData(MOCK_PRODUCTS.stream().map(this::toNodeListItem).toList());
        response.setTotalCount(response.getData().size());
        response.setPageToken(MOCK_PRODUCTS.get(MOCK_PRODUCTS.size() - 1).nodeId());
        return response;
    }

    public ExigerSCCTargetNodesResponse buildTargetNodes(String clientId, String sourceNodeId) {
        MockProductSeed seed = findByNodeId(sourceNodeId).orElseGet(() -> syntheticSeed(sourceNodeId));

        ExigerSCCTargetNodesResponse response = new ExigerSCCTargetNodesResponse();
        response.setSourceNode(toProductNode(seed));
        response.setTargetNodesEdges(List.of(
                toCompanyEdge(seed),
                toComponentEdge(seed)
        ));
        response.setPageToken(null);
        return response;
    }

    public ExigerSCCComponentLookupResponse buildComponentLookup(String clientId, String componentReferenceId) {
        MockProductSeed seed = findByComponentReferenceId(componentReferenceId).orElseGet(() -> syntheticSeed(componentReferenceId));

        ExigerSCCComponentLookupResponse response = new ExigerSCCComponentLookupResponse();
        response.setComponents(new LinkedHashMap<>(Map.of(componentReferenceId, toComponentRecord(seed, componentReferenceId))));
        return response;
    }

    public ExigerSCCLocationLookupResponse buildLocationLookup(String clientId, String locationReferenceId) {
        MockProductSeed seed = findByLocationReferenceId(locationReferenceId).orElseGet(() -> syntheticSeed(locationReferenceId));

        ExigerSCCLocationLookupResponse response = new ExigerSCCLocationLookupResponse();
        response.setLocations(new LinkedHashMap<>(Map.of(locationReferenceId, toLocationEnvelope(seed, locationReferenceId))));
        return response;
    }

    public ExigerSCCCompanyLookupResponse buildCompanyLookup(String clientId, String companyId) {
        MockProductSeed seed = findByCompanyId(companyId).orElseGet(() -> syntheticSeed(companyId));

        ExigerSCCCompanyLookupResponse response = new ExigerSCCCompanyLookupResponse();
        response.setCompanies(new LinkedHashMap<>(Map.of(companyId, toCompanyEnvelope(seed, companyId))));
        return response;
    }

    private ExigerSCCNodeListResponse.NodeListItem toNodeListItem(MockProductSeed seed) {
        ExigerSCCNodeListResponse.NodeListItem item = new ExigerSCCNodeListResponse.NodeListItem();
        item.setNode(toProductNode(seed));
        item.setProductCategory(toProductCategory(seed));
        item.setAggregations(toAggregations(seed));
        return item;
    }

    private ExigerSCCNodeListResponse.SCCNode toProductNode(MockProductSeed seed) {
        ExigerSCCNodeListResponse.SCCNode node = new ExigerSCCNodeListResponse.SCCNode();
        node.setNodeId(seed.nodeId());
        node.setBomIndex(seed.nodeId());
        node.setNodeType("PRODUCT");
        node.setReferenceId(seed.componentReferenceId());
        node.setHeadId(seed.nodeId());
        node.setValidation(null);
        return node;
    }

    private ExigerSCCNodeListResponse.ProductCategory toProductCategory(MockProductSeed seed) {
        ExigerSCCNodeListResponse.ProductCategory category = new ExigerSCCNodeListResponse.ProductCategory();
        category.setProductCategoryId(seed.productCategoryId());
        category.setDisplayName(seed.productCategoryDisplayName());
        category.setCategoryIndex(seed.productCategoryId());
        return category;
    }

    private ExigerSCCNodeListResponse.Aggregations toAggregations(MockProductSeed seed) {
        ExigerSCCNodeListResponse.Aggregations aggregations = new ExigerSCCNodeListResponse.Aggregations();
        aggregations.setNodeId(seed.nodeId());
        aggregations.setComponentCount(seed.componentCount());
        aggregations.setCompanyCount(seed.companyCount());
        aggregations.setMaterialCount(seed.materialCount());
        aggregations.setMaterialComponentCount(seed.materialComponentCount());
        return aggregations;
    }

    private ExigerSCCTargetNodesResponse.TargetNodeEdge toCompanyEdge(MockProductSeed seed) {
        ExigerSCCTargetNodesResponse.TargetNodeEdge edge = new ExigerSCCTargetNodesResponse.TargetNodeEdge();
        ExigerSCCNodeListResponse.SCCNode companyNode = new ExigerSCCNodeListResponse.SCCNode();
        companyNode.setNodeId(seed.nodeId() + ".company");
        companyNode.setBomIndex(seed.nodeId() + ".company");
        companyNode.setNodeType("COMPANY");
        companyNode.setReferenceId(seed.locationReferenceId());
        companyNode.setHeadId(seed.nodeId());
        companyNode.setValidation(null);
        edge.setNode(companyNode);

        ExigerSCCTargetNodesResponse.EdgeToSource edgeToSource = new ExigerSCCTargetNodesResponse.EdgeToSource();
        edgeToSource.setEdgeId(seed.nodeId() + ".edge.company");
        edgeToSource.setSourceNodeId(seed.nodeId());
        edgeToSource.setTargetNodeId(companyNode.getNodeId());
        edgeToSource.setHeadId(seed.nodeId());
        edgeToSource.setRelationshipUnit(null);
        edgeToSource.setRelationshipValue(null);
        edge.setEdgeToSource(edgeToSource);
        return edge;
    }

    private ExigerSCCTargetNodesResponse.TargetNodeEdge toComponentEdge(MockProductSeed seed) {
        ExigerSCCTargetNodesResponse.TargetNodeEdge edge = new ExigerSCCTargetNodesResponse.TargetNodeEdge();
        ExigerSCCNodeListResponse.SCCNode componentNode = new ExigerSCCNodeListResponse.SCCNode();
        componentNode.setNodeId(seed.nodeId() + ".component");
        componentNode.setBomIndex(seed.nodeId() + ".component");
        componentNode.setNodeType("COMPONENT");
        componentNode.setReferenceId(seed.componentReferenceId());
        componentNode.setHeadId(seed.nodeId());
        componentNode.setValidation(null);
        edge.setNode(componentNode);

        ExigerSCCTargetNodesResponse.EdgeToSource edgeToSource = new ExigerSCCTargetNodesResponse.EdgeToSource();
        edgeToSource.setEdgeId(seed.nodeId() + ".edge.component");
        edgeToSource.setSourceNodeId(seed.nodeId());
        edgeToSource.setTargetNodeId(componentNode.getNodeId());
        edgeToSource.setHeadId(seed.nodeId());
        edgeToSource.setRelationshipUnit(null);
        edgeToSource.setRelationshipValue(null);
        edge.setEdgeToSource(edgeToSource);
        return edge;
    }

    private ExigerSCCComponentLookupResponse.ComponentRecord toComponentRecord(MockProductSeed seed, String componentReferenceId) {
        ExigerSCCComponentLookupResponse.ComponentRecord component = new ExigerSCCComponentLookupResponse.ComponentRecord();
        component.setId(componentReferenceId);
        component.setVersion(1);
        component.setStereotypeId("sdx_cmpnt_goldstereo0000000001");
        component.setStereotypeVersion(1);
        component.setCreatedDate(seed.createdDate());
        component.setLastModifiedDate(seed.lastModifiedDate());
        component.setAdjudicationStatusId(null);
        component.setLastAdjudicationDate(seed.lastAdjudicationDate());

        ExigerSCCComponentLookupResponse.Attributes attributes = new ExigerSCCComponentLookupResponse.Attributes();
        attributes.setPartNumber(seed.partNumber());
        attributes.setCriticality(seed.criticality());
        attributes.setDescription(seed.description());
        attributes.setOverallRiskScore(seed.overallRiskScore());
        component.setAttributes(attributes);
        return component;
    }

    private ExigerSCCLocationLookupResponse.LocationEnvelope toLocationEnvelope(MockProductSeed seed, String locationReferenceId) {
        ExigerSCCLocationLookupResponse.LocationEnvelope envelope = new ExigerSCCLocationLookupResponse.LocationEnvelope();

        ExigerSCCLocationLookupResponse.Location location = new ExigerSCCLocationLookupResponse.Location();
        location.setLocationId(locationReferenceId);
        location.setVersion(1);
        location.setEntityId("seeded_location");
        location.setEntityVersion(1);
        location.setCreatedDate(seed.createdDate());
        location.setLastModifiedDate(seed.lastModifiedDate());
        location.setCustomAttributeData(Map.of());
        location.setCompanyId(seed.companyId());
        location.setOneIdIdentifier(null);
        location.setAdjudicationStatusId("sdx_cmpny_sadjudic003");
        location.setThirdPartyId(null);
        location.setCriticality(seed.criticality());
        envelope.setLocation(location);

        ExigerSCCLocationLookupResponse.UnvalidatedLocationData unvalidatedLocationData = new ExigerSCCLocationLookupResponse.UnvalidatedLocationData();
        unvalidatedLocationData.setLocationId(locationReferenceId);
        unvalidatedLocationData.setCountry(seed.country());
        unvalidatedLocationData.setIso3166Code(null);
        unvalidatedLocationData.setLanguage(seed.language());
        unvalidatedLocationData.setRoute(null);
        unvalidatedLocationData.setLocality(null);
        unvalidatedLocationData.setPostCode(null);
        unvalidatedLocationData.setRegion(null);
        unvalidatedLocationData.setFullAddress(null);
        unvalidatedLocationData.setLatitude(seed.latitude());
        unvalidatedLocationData.setLongitude(seed.longitude());
        envelope.setUnvalidatedLocationData(unvalidatedLocationData);
        envelope.setMergeSource(null);
        return envelope;
    }

    private ExigerSCCCompanyLookupResponse.CompanyEnvelope toCompanyEnvelope(MockProductSeed seed, String companyId) {
        ExigerSCCCompanyLookupResponse.CompanyEnvelope envelope = new ExigerSCCCompanyLookupResponse.CompanyEnvelope();

        ExigerSCCCompanyLookupResponse.Company company = new ExigerSCCCompanyLookupResponse.Company();
        company.setCompanyId(companyId);
        company.setVersion(1);
        company.setEntityId("seeded_company");
        company.setEntityVersion(1);
        company.setCreatedDate(seed.createdDate());
        company.setLastModifiedDate(seed.lastModifiedDate());
        company.setCustomAttributeData(Map.of("city", seed.city(), "name", seed.companyName()));
        company.setOneIdIdentifier(null);
        company.setAdjudicationStatusId("sdx_cmpny_sadjudic003");
        company.setThirdPartyId(null);
        envelope.setCompany(company);

        ExigerSCCCompanyLookupResponse.UnvalidatedCompanyData unvalidatedCompanyData = new ExigerSCCCompanyLookupResponse.UnvalidatedCompanyData();
        unvalidatedCompanyData.setCompanyId(companyId);
        unvalidatedCompanyData.setName(seed.companyName());
        unvalidatedCompanyData.setWebsite(seed.website());
        unvalidatedCompanyData.setDuns(null);
        unvalidatedCompanyData.setNaics(null);
        unvalidatedCompanyData.setCage(null);
        unvalidatedCompanyData.setUei(null);
        unvalidatedCompanyData.setLanguage(seed.language());
        unvalidatedCompanyData.setUnit(null);
        unvalidatedCompanyData.setBuildingNumber(null);
        unvalidatedCompanyData.setStreetAddress(null);
        unvalidatedCompanyData.setCity(seed.city());
        unvalidatedCompanyData.setCounty(null);
        unvalidatedCompanyData.setDistrict(null);
        unvalidatedCompanyData.setState(null);
        unvalidatedCompanyData.setPostCode(null);
        unvalidatedCompanyData.setCountry(seed.country());
        unvalidatedCompanyData.setIso3166Code(null);
        unvalidatedCompanyData.setFullAddress(null);
        unvalidatedCompanyData.setIndustryCode(null);
        envelope.setUnvalidatedCompanyData(unvalidatedCompanyData);
        envelope.setMergeSource(null);
        return envelope;
    }

    private Optional<MockProductSeed> findByNodeId(String nodeId) {
        return MOCK_PRODUCTS.stream().filter(seed -> seed.nodeId().equals(nodeId)).findFirst();
    }

    private Optional<MockProductSeed> findByComponentReferenceId(String componentReferenceId) {
        return MOCK_PRODUCTS.stream().filter(seed -> seed.componentReferenceId().equals(componentReferenceId)).findFirst();
    }

    private Optional<MockProductSeed> findByLocationReferenceId(String locationReferenceId) {
        return MOCK_PRODUCTS.stream().filter(seed -> seed.locationReferenceId().equals(locationReferenceId)).findFirst();
    }

    private Optional<MockProductSeed> findByCompanyId(String companyId) {
        return MOCK_PRODUCTS.stream().filter(seed -> seed.companyId().equals(companyId)).findFirst();
    }

    private MockProductSeed syntheticSeed(String key) {
        return new MockProductSeed(
                key,
                key.startsWith("sdx_cmpnt_") ? key : "sdx_cmpnt_" + sanitizeKey(key),
                key.startsWith("sdx_loc_") ? key : "sdx_loc_" + sanitizeKey(key),
                key.startsWith("sdx_cmpny_") ? key : "sdx_cmpny_" + sanitizeKey(key),
                "sdx_prd_mock_category",
                "Synthetic Product",
                1,
                1,
                0,
                0,
                "MOCK-" + shortenKey(key),
                "Synthetic SCC Product",
                "LOW",
                0,
                "2026-02-05T14:17:40.103681Z",
                "2026-02-05T14:17:40.103681Z",
                "2026-02-05T14:17:40.103681Z",
                "Synthetic Supplier",
                "https://example.com",
                "New York",
                "United States",
                new BigDecimal("40.7128"),
                new BigDecimal("-74.0060"),
                "en"
        );
    }

    private String sanitizeKey(String key) {
        return key.replaceAll("[^A-Za-z0-9]", "").toLowerCase();
    }

    private String shortenKey(String key) {
        String sanitized = sanitizeKey(key);
        return sanitized.length() <= 8 ? sanitized : sanitized.substring(0, 8);
    }

    private record MockProductSeed(
            String nodeId,
            String componentReferenceId,
            String locationReferenceId,
            String companyId,
            String productCategoryId,
            String productCategoryDisplayName,
            Integer componentCount,
            Integer companyCount,
            Integer materialCount,
            Integer materialComponentCount,
            String partNumber,
            String description,
            String criticality,
            Integer overallRiskScore,
            String createdDate,
            String lastModifiedDate,
            String lastAdjudicationDate,
            String companyName,
            String website,
            String city,
            String country,
            BigDecimal latitude,
            BigDecimal longitude,
            String language
    ) {
    }
}
