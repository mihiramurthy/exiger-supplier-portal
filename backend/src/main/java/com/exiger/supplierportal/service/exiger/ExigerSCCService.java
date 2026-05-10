package com.exiger.supplierportal.service.exiger;

import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCCompanyLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCComponentLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCLocationLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCNodeListResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCProductDetailsResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCSupplierProductsResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCTargetNodesResponse;
import com.exiger.supplierportal.exception.ExigerServiceUnavailableException;
import com.exiger.supplierportal.exception.RelationshipNotFoundException;
import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.repository.ClientSupplierRepository;
import com.exiger.supplierportal.repository.UserAccessRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service("exigerSccExigerService")
@RequiredArgsConstructor
@Slf4j
public class ExigerSCCService {

    private final RestTemplate restTemplate;
    private final ExigerAuthService authService;
    private final ObjectMapper objectMapper;
    private final ClientSupplierRepository clientSupplierRepository;
    private final UserAccessRepository userAccessRepository;
    private final ExigerSCCMockDataFactory exigerSccMockDataFactory;

    @Value("${exiger.api.base-url}")
    private String exigerApiBaseUrl;

    @Value("${exiger.scc.product-service-url}")
    private String productServiceUrl;

    @Value("${exiger.component.base-url:${exiger.api.base-url}}")
    private String exigerComponentBaseUrl;

    @Value("${exiger.company.base-url:${exiger.api.base-url}}")
    private String exigerCompanyBaseUrl;

    private final HttpClient httpClient = HttpClient.newHttpClient();
    // TODO: This endpoint may not use the same auth service
    // May need to create a separate auth service for SCC if it uses a different token or authentication method
    private final ExigerAuthService exigerAuthService;

    public ResponseEntity<Map<String, Object>> getNodeId(String clientId) {
        try {
            String url = productServiceUrl + "/v1/client/" + clientId + "/Product";

            Map<String, Object> requestBody = new HashMap<>();
            String jsonBody = objectMapper.writeValueAsString(requestBody);

            String accessToken = exigerAuthService.getExigerAuthToken().getAccessToken();

            HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + accessToken)
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            @SuppressWarnings("unchecked")
            Map<String, Object> responseBody = objectMapper.readValue(response.body(), Map.class);

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> dataArray = (List<Map<String, Object>>) responseBody.get("data");
            List<Map<String, Object>> nodeIds = new ArrayList<>();

            if (dataArray != null) {
                for (Map<String, Object> item : dataArray) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> node = (Map<String, Object>) item.get("node");
                    if (node != null && node.containsKey("nodeId")) {
                        Map<String, Object> nodeEntry = new HashMap<>();
                        nodeEntry.put("nodeId", node.get("nodeId"));
                        nodeIds.add(nodeEntry);
                    }
                }
            }

            Map<String, Object> result = new HashMap<>();
            result.put("data", nodeIds);

            return ResponseEntity.status(response.statusCode()).body(result);
        } catch (Exception exception) {
            log.error("Failed to retrieve node IDs for clientId={}", clientId, exception);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to call Product Service");
            errorResponse.put("message", "An internal error occurred while retrieving node IDs");
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    public List<String> getProductNodeIds(String clientId) {
        String token = exigerAuthService.getExigerAuthToken().getAccessToken();
        String url = productServiceUrl + "/v1/client/" + clientId + "/PRODUCT";

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<String> request = new HttpEntity<>("{}", headers);

        ResponseEntity<JsonNode> response = restTemplate.exchange(
            url,
            HttpMethod.GET,
            request,
            JsonNode.class
        );

        if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
            throw new RuntimeException("Failed to fetch product nodes: " + response.getStatusCode());
        }

        List<String> nodeIds = new ArrayList<>();
        JsonNode data = response.getBody().get("data");

        if (data != null && data.isArray()) {
            for (JsonNode item : data) {
                JsonNode node = item.get("node");
                if (node != null && node.has("nodeId")) {
                    nodeIds.add(node.get("nodeId").asText());
                }
            }
        }

        return nodeIds;
    }

    public List<String> getReferenceIds(String clientId, List<String> nodeIds) {
        String token = exigerAuthService.getExigerAuthToken().getAccessToken();
        List<String> referenceIds = new ArrayList<>();

        for (String nodeId : nodeIds) {
            String url = productServiceUrl + "/v1/client/" + clientId + "/PRODUCT/targetNodes?sourceNodeId=" + nodeId;

            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(token);
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<String> request = new HttpEntity<>("{}", headers);

            ResponseEntity<JsonNode> response = restTemplate.exchange(
                url,
                HttpMethod.GET,
                request,
                JsonNode.class
            );

            if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
                throw new RuntimeException("Failed to fetch target nodes for nodeId: " + nodeId);
            }

            JsonNode targetNodesEdges = response.getBody().get("targetNodesEdges");

            if (targetNodesEdges != null && targetNodesEdges.isArray()) {
                for (JsonNode edge : targetNodesEdges) {
                    JsonNode node = edge.get("node");
                    if (node != null) {
                        String nodeType = node.has("nodeType") ? node.get("nodeType").asText() : "";
                        if (("Company".equalsIgnoreCase(nodeType) || "Component".equalsIgnoreCase(nodeType))
                            && node.hasNonNull("referenceId")) {
                            referenceIds.add(node.get("referenceId").asText());
                        }
                    }
                }
            }
        }

        return referenceIds;
    }

    public ExigerSCCSupplierProductsResponse getSupplierProducts(String clientId, String supplierId) {
        if (clientId == null || clientId.isBlank()) {
            throw new IllegalArgumentException("clientId is required");
        }
        if (supplierId == null || supplierId.isBlank()) {
            throw new IllegalArgumentException("supplierId is required");
        }

        ClientSupplier relationship = clientSupplierRepository
                .findByClient_ClientIdAndSupplierId(clientId, supplierId)
                .orElseThrow(() -> new RelationshipNotFoundException(clientId, supplierId));

        ExigerSCCSupplierProductsResponse response = new ExigerSCCSupplierProductsResponse();
        response.setClientId(clientId);
        response.setSupplierId(relationship.getSupplierId());

        ExigerSCCSupplierProductsResponse.Supplier supplier = new ExigerSCCSupplierProductsResponse.Supplier();
        supplier.setName(relationship.getSupplierName());
        response.setSupplier(supplier);

        ExigerSCCNodeListResponse productNodes = getProductNodesOrMock(clientId);
        List<ExigerSCCNodeListResponse.NodeListItem> nodeItems = productNodes.getData() == null
                ? Collections.emptyList()
                : productNodes.getData();

        List<ExigerSCCProductDetailsResponse> products = new ArrayList<>();
        for (ExigerSCCNodeListResponse.NodeListItem nodeItem : nodeItems) {
            if (nodeItem == null || nodeItem.getNode() == null || nodeItem.getNode().getNodeId() == null) {
                continue;
            }
            products.add(buildProductResponse(clientId, nodeItem));
        }

        response.setProducts(products);
        return response;
    }

    public List<ExigerSCCSupplierProductsResponse> getSupplierProductsAcrossAllClients(String userEmail) {
        if (userEmail == null || userEmail.isBlank()) {
            throw new IllegalArgumentException("userEmail is required");
        }

        List<ClientSupplier> relationships = userAccessRepository.findAllActiveClientSuppliersByUserEmail(userEmail);
        if (relationships.isEmpty()) {
            return Collections.emptyList();
        }

        List<ExigerSCCSupplierProductsResponse> productsByClient = new ArrayList<>();
        for (ClientSupplier relationship : relationships) {
            productsByClient.add(getSupplierProducts(
                    relationship.getClient().getClientId(),
                    relationship.getSupplierId()
            ));
        }

        return productsByClient;
    }

    public ExigerSCCNodeListResponse getNodesByType(String clientId, String nodeType) {
        if (clientId == null || clientId.isBlank()) {
            throw new IllegalArgumentException("clientId is required");
        }
        if (nodeType == null || nodeType.isBlank()) {
            throw new IllegalArgumentException("nodeType is required");
        }

        String endpoint = getRequiredBaseUrl(productServiceUrl) + "/v1/client/" + clientId + "/" + nodeType;
        return executeGet(endpoint, ExigerSCCNodeListResponse.class, "SCC node list");
    }

    public ExigerSCCTargetNodesResponse getTargetNodes(String clientId, String nodeType, String sourceNodeId) {
        if (clientId == null || clientId.isBlank()) {
            throw new IllegalArgumentException("clientId is required");
        }
        if (nodeType == null || nodeType.isBlank()) {
            throw new IllegalArgumentException("nodeType is required");
        }
        if (sourceNodeId == null || sourceNodeId.isBlank()) {
            throw new IllegalArgumentException("sourceNodeId is required");
        }

        String endpoint = getRequiredBaseUrl(productServiceUrl)
                + "/v1/client/" + clientId + "/" + nodeType + "/targetNodes?sourceNodeId=" + sourceNodeId;
        return executeGet(endpoint, ExigerSCCTargetNodesResponse.class, "SCC target nodes");
    }

    public Optional<ExigerSCCComponentLookupResponse> getComponentByReferenceId(String clientId, String componentReferenceId) {
        String endpoint = getRequiredBaseUrl(exigerComponentBaseUrl) + "/v1/client/" + clientId + "/components/" + componentReferenceId;
        return executeLookup(endpoint, "component")
                .flatMap(response -> extractLookupResponse(response, componentReferenceId, ExigerSCCComponentLookupResponse.class));
    }

    public Optional<ExigerSCCLocationLookupResponse> getLocationByReferenceId(String clientId, String locationReferenceId) {
        String endpoint = getRequiredBaseUrl(exigerCompanyBaseUrl) + "/v1/client/" + clientId + "/location/" + locationReferenceId;
        return executeLookup(endpoint, "location")
                .flatMap(response -> extractLookupResponse(response, locationReferenceId, ExigerSCCLocationLookupResponse.class));
    }

    public Optional<ExigerSCCCompanyLookupResponse> getCompanyByReferenceId(String clientId, String companyReferenceId) {
        String endpoint = getRequiredBaseUrl(exigerCompanyBaseUrl) + "/v1/client/" + clientId + "/company/" + companyReferenceId;
        return executeLookup(endpoint, "company")
                .flatMap(response -> extractLookupResponse(response, companyReferenceId, ExigerSCCCompanyLookupResponse.class));
    }

    private Optional<JsonNode> executeLookup(String endpoint, String dataType) {
        String accessToken = getRequiredAccessToken();
        HttpEntity<Void> request = new HttpEntity<>(buildJsonHeaders(accessToken));

        try {
            ResponseEntity<JsonNode> response = restTemplate.exchange(endpoint, HttpMethod.GET, request, JsonNode.class);
            if (response == null || !response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
                return Optional.empty();
            }
            return Optional.of(response.getBody());
        } catch (HttpStatusCodeException ex) {
            if (ex.getStatusCode().is4xxClientError()) {
                return Optional.empty();
            }
            throw new ExigerServiceUnavailableException("Exiger " + dataType + " lookup failed", ex);
        } catch (RestClientException ex) {
            throw new ExigerServiceUnavailableException("Failed to call Exiger " + dataType + " endpoint", ex);
        }
    }

    private ExigerSCCProductDetailsResponse buildProductResponse(
            String clientId,
            ExigerSCCNodeListResponse.NodeListItem nodeItem) {

        ExigerSCCProductDetailsResponse response = new ExigerSCCProductDetailsResponse();
        if (nodeItem.getProductCategory() != null) {
            response.setProductCategory(nodeItem.getProductCategory().getDisplayName());
        }
        if (nodeItem.getAggregations() != null) {
            response.setComponentCount(nodeItem.getAggregations().getComponentCount());
            response.setCompanyCount(nodeItem.getAggregations().getCompanyCount());
        }

        ExigerSCCTargetNodesResponse targetNodes = getTargetNodesOrMock(clientId, nodeItem.getNode().getNodeId());
        List<ExigerSCCTargetNodesResponse.TargetNodeEdge> targetNodeEdges = targetNodes.getTargetNodesEdges() == null
                ? Collections.emptyList()
                : targetNodes.getTargetNodesEdges();

        LinkedHashSet<String> componentReferenceIds = new LinkedHashSet<>();
        if (nodeItem.getNode().getReferenceId() != null && !nodeItem.getNode().getReferenceId().isBlank()) {
            componentReferenceIds.add(nodeItem.getNode().getReferenceId());
        }

        LinkedHashSet<String> locationReferenceIds = new LinkedHashSet<>();
        for (ExigerSCCTargetNodesResponse.TargetNodeEdge edge : targetNodeEdges) {
            if (edge == null || edge.getNode() == null || edge.getNode().getReferenceId() == null) {
                continue;
            }

            String targetNodeType = edge.getNode().getNodeType();
            if ("COMPONENT".equalsIgnoreCase(targetNodeType)) {
                componentReferenceIds.add(edge.getNode().getReferenceId());
            } else if ("COMPANY".equalsIgnoreCase(targetNodeType)) {
                locationReferenceIds.add(edge.getNode().getReferenceId());
            }
        }

        getPrimaryComponent(clientId, componentReferenceIds)
                .ifPresent(component -> populateComponentSummary(response, component));
        getPrimaryCompany(clientId, locationReferenceIds)
                .ifPresent(company -> populateCompanySummary(response, company));

        return response;
    }

    private Optional<ExigerSCCComponentLookupResponse.ComponentRecord> getPrimaryComponent(
            String clientId,
            LinkedHashSet<String> componentReferenceIds) {

        for (String componentReferenceId : componentReferenceIds) {
            ExigerSCCComponentLookupResponse componentLookup = getComponentLookupOrMock(clientId, componentReferenceId);
            ExigerSCCComponentLookupResponse.ComponentRecord componentRecord = componentLookup.getComponents().get(componentReferenceId);
            if (componentRecord != null) {
                return Optional.of(componentRecord);
            }
        }
        return Optional.empty();
    }

    private Optional<ExigerSCCCompanyLookupResponse.CompanyEnvelope> getPrimaryCompany(
            String clientId,
            LinkedHashSet<String> locationReferenceIds) {

        for (String locationReferenceId : locationReferenceIds) {
            ExigerSCCLocationLookupResponse locationLookup = getLocationLookupOrMock(clientId, locationReferenceId);
            ExigerSCCLocationLookupResponse.LocationEnvelope locationEnvelope = locationLookup.getLocations().get(locationReferenceId);
            if (locationEnvelope == null
                    || locationEnvelope.getLocation() == null
                    || locationEnvelope.getLocation().getCompanyId() == null
                    || locationEnvelope.getLocation().getCompanyId().isBlank()) {
                continue;
            }

            String companyId = locationEnvelope.getLocation().getCompanyId();
            ExigerSCCCompanyLookupResponse companyLookup = getCompanyLookupOrMock(clientId, companyId);
            ExigerSCCCompanyLookupResponse.CompanyEnvelope companyEnvelope = companyLookup.getCompanies().get(companyId);
            if (companyEnvelope != null) {
                return Optional.of(companyEnvelope);
            }
        }
        return Optional.empty();
    }

    private void populateComponentSummary(
            ExigerSCCProductDetailsResponse response,
            ExigerSCCComponentLookupResponse.ComponentRecord componentRecord) {

        response.setLastAdjudicationDate(componentRecord.getLastAdjudicationDate());

        ExigerSCCComponentLookupResponse.Attributes attributes = componentRecord.getAttributes();
        if (attributes == null) {
            return;
        }

        response.setProductNumber(attributes.getPartNumber());
        response.setProductDescription(attributes.getDescription());
        response.setCriticality(attributes.getCriticality());
        response.setOverallRiskScore(attributes.getOverallRiskScore());
    }

    private void populateCompanySummary(
            ExigerSCCProductDetailsResponse response,
            ExigerSCCCompanyLookupResponse.CompanyEnvelope companyEnvelope) {

        if (companyEnvelope == null || companyEnvelope.getUnvalidatedCompanyData() == null) {
            return;
        }

        ExigerSCCCompanyLookupResponse.UnvalidatedCompanyData companyData =
                companyEnvelope.getUnvalidatedCompanyData();
        ExigerSCCProductDetailsResponse.Manufacturer manufacturer = new ExigerSCCProductDetailsResponse.Manufacturer();
        manufacturer.setName(companyData.getName());
        manufacturer.setCity(companyData.getCity());
        manufacturer.setCountry(companyData.getCountry());
        manufacturer.setWebsite(companyData.getWebsite());
        response.setManufacturer(manufacturer);
    }

    private ExigerSCCNodeListResponse getProductNodesOrMock(String clientId) {
        try {
            return getNodesByType(clientId, "PRODUCT");
        } catch (RuntimeException ex) {
            log.warn("Falling back to mock SCC product nodes for clientId={}", clientId, ex);
            return exigerSccMockDataFactory.buildProductNodes(clientId);
        }
    }

    private ExigerSCCTargetNodesResponse getTargetNodesOrMock(String clientId, String sourceNodeId) {
        try {
            return getTargetNodes(clientId, "PRODUCT", sourceNodeId);
        } catch (RuntimeException ex) {
            log.warn("Falling back to mock SCC target nodes for clientId={} sourceNodeId={}", clientId, sourceNodeId, ex);
            return exigerSccMockDataFactory.buildTargetNodes(clientId, sourceNodeId);
        }
    }

    private ExigerSCCComponentLookupResponse getComponentLookupOrMock(String clientId, String componentReferenceId) {
        try {
            return getComponentByReferenceId(clientId, componentReferenceId)
                    .orElseGet(() -> exigerSccMockDataFactory.buildComponentLookup(clientId, componentReferenceId));
        } catch (RuntimeException ex) {
            log.warn("Falling back to mock SCC component lookup for clientId={} componentReferenceId={}",
                    clientId, componentReferenceId, ex);
            return exigerSccMockDataFactory.buildComponentLookup(clientId, componentReferenceId);
        }
    }

    private ExigerSCCLocationLookupResponse getLocationLookupOrMock(String clientId, String locationReferenceId) {
        try {
            return getLocationByReferenceId(clientId, locationReferenceId)
                    .orElseGet(() -> exigerSccMockDataFactory.buildLocationLookup(clientId, locationReferenceId));
        } catch (RuntimeException ex) {
            log.warn("Falling back to mock SCC location lookup for clientId={} locationReferenceId={}",
                    clientId, locationReferenceId, ex);
            return exigerSccMockDataFactory.buildLocationLookup(clientId, locationReferenceId);
        }
    }

    private ExigerSCCCompanyLookupResponse getCompanyLookupOrMock(String clientId, String companyId) {
        try {
            return getCompanyByReferenceId(clientId, companyId)
                    .orElseGet(() -> exigerSccMockDataFactory.buildCompanyLookup(clientId, companyId));
        } catch (RuntimeException ex) {
            log.warn("Falling back to mock SCC company lookup for clientId={} companyId={}", clientId, companyId, ex);
            return exigerSccMockDataFactory.buildCompanyLookup(clientId, companyId);
        }
    }

    private <T> T executeGet(String endpoint, Class<T> responseType, String dataType) {
        String accessToken = getRequiredAccessToken();
        HttpEntity<Void> request = new HttpEntity<>(buildJsonHeaders(accessToken));

        try {
            ResponseEntity<T> response = restTemplate.exchange(endpoint, HttpMethod.GET, request, responseType);
            if (response == null || !response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
                throw new ExigerServiceUnavailableException("Exiger " + dataType + " request failed");
            }
            return response.getBody();
        } catch (HttpStatusCodeException ex) {
            throw new ExigerServiceUnavailableException("Exiger " + dataType + " request failed", ex);
        } catch (RestClientException ex) {
            throw new ExigerServiceUnavailableException("Failed to call Exiger " + dataType + " endpoint", ex);
        }
    }

    private <T> Optional<T> extractLookupResponse(JsonNode response, String key, Class<T> targetType) {
        if (response == null || key == null || key.isBlank()) {
            return Optional.empty();
        }
        if (!response.has(key) || response.get(key).isNull()) {
            return Optional.empty();
        }

        return Optional.of(objectMapper.convertValue(response, targetType));
    }

    private HttpHeaders buildJsonHeaders(String accessToken) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setAccept(List.of(MediaType.APPLICATION_JSON));
        return headers;
    }

    private String getRequiredBaseUrl(String baseUrl) {
        String resolvedBaseUrl = (baseUrl == null || baseUrl.isBlank()) ? exigerApiBaseUrl : baseUrl;
        if (resolvedBaseUrl == null || resolvedBaseUrl.isBlank()) {
            throw new IllegalArgumentException("Exiger API base URL is not configured");
        }
        return resolvedBaseUrl;
    }

    private String getRequiredAccessToken() {
        String accessToken = authService.getExigerAuthToken().getAccessToken();
        if (accessToken == null || accessToken.isBlank()) {
            throw new IllegalArgumentException("Exiger auth token is missing");
        }
        return accessToken;
    }
}
