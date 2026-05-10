package com.exiger.supplierportal.service.exiger;

import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCCompanyLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCComponentLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCLocationLookupResponse;
import com.exiger.supplierportal.exception.ExigerServiceUnavailableException;
import com.exiger.supplierportal.model.ExigerAuthToken;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Unit tests for ExigerSCCService, focused on request URL/method construction
 * and response parsing/error handling for getProductNodeIds, getReferenceIds,
 * and the reference lookup methods.
 */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ExigerSCCServiceTest {

    private static final String CLIENT_ID = "client-001";
    private static final String PRODUCT_SERVICE_URL = "https://product.exiger.test";
    private static final String COMPONENT_BASE_URL = "https://component.exiger.test";
    private static final String COMPANY_BASE_URL = "https://company.exiger.test";
    private static final String ACCESS_TOKEN = "test-access-token";

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Mock
    private RestTemplate restTemplate;

    @Mock
    private ExigerAuthService authService;

    @Mock
    private ExigerAuthService exigerAuthService;

    @InjectMocks
    private ExigerSCCService service;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(service, "exigerApiBaseUrl", "https://api.exiger.test");
        ReflectionTestUtils.setField(service, "productServiceUrl", PRODUCT_SERVICE_URL);
        ReflectionTestUtils.setField(service, "exigerComponentBaseUrl", COMPONENT_BASE_URL);
        ReflectionTestUtils.setField(service, "exigerCompanyBaseUrl", COMPANY_BASE_URL);
        ReflectionTestUtils.setField(service, "objectMapper", objectMapper);

        ExigerAuthToken token = new ExigerAuthToken();
        token.setAccessToken(ACCESS_TOKEN);
        when(authService.getExigerAuthToken()).thenReturn(token);
        when(exigerAuthService.getExigerAuthToken()).thenReturn(token);
    }

    // ------------------------------------------------------------------ getProductNodeIds

    @Test
    void getProductNodeIds_BuildsCorrectUrl() throws Exception {
        JsonNode body = objectMapper.createObjectNode().set("data", objectMapper.createArrayNode());
        when(restTemplate.exchange(
                eq(PRODUCT_SERVICE_URL + "/v1/client/" + CLIENT_ID + "/PRODUCT"),
                eq(HttpMethod.GET),
                any(HttpEntity.class),
                eq(JsonNode.class)
        )).thenReturn(new ResponseEntity<>(body, HttpStatus.OK));

        service.getProductNodeIds(CLIENT_ID);

        verify(restTemplate).exchange(
                eq(PRODUCT_SERVICE_URL + "/v1/client/" + CLIENT_ID + "/PRODUCT"),
                eq(HttpMethod.GET),
                any(HttpEntity.class),
                eq(JsonNode.class)
        );
    }

    @Test
    void getProductNodeIds_ParsesNodeIdsFromResponse() throws Exception {
        String json = """
                {
                  "data": [
                    { "node": { "nodeId": "node-1" } },
                    { "node": { "nodeId": "node-2" } }
                  ]
                }
                """;
        JsonNode body = objectMapper.readTree(json);
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(body, HttpStatus.OK));

        List<String> result = service.getProductNodeIds(CLIENT_ID);

        assertThat(result).containsExactly("node-1", "node-2");
    }

    @Test
    void getProductNodeIds_SkipsItemsWithoutNodeId() throws Exception {
        String json = """
                {
                  "data": [
                    { "node": { "nodeId": "node-1" } },
                    { "other": "value" },
                    { "node": {} }
                  ]
                }
                """;
        JsonNode body = objectMapper.readTree(json);
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(body, HttpStatus.OK));

        List<String> result = service.getProductNodeIds(CLIENT_ID);

        assertThat(result).containsExactly("node-1");
    }

    @Test
    void getProductNodeIds_ReturnsEmptyListWhenDataIsNull() throws Exception {
        String json = "{}";
        JsonNode body = objectMapper.readTree(json);
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(body, HttpStatus.OK));

        List<String> result = service.getProductNodeIds(CLIENT_ID);

        assertThat(result).isEmpty();
    }

    @Test
    void getProductNodeIds_ThrowsWhenResponseIsNotSuccessful() {
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(null, HttpStatus.BAD_GATEWAY));

        assertThatThrownBy(() -> service.getProductNodeIds(CLIENT_ID))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Failed to fetch product nodes");
    }

    @Test
    void getProductNodeIds_ThrowsWhenBodyIsNull() {
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(null, HttpStatus.OK));

        assertThatThrownBy(() -> service.getProductNodeIds(CLIENT_ID))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Failed to fetch product nodes");
    }

    // ------------------------------------------------------------------ getReferenceIds

    @Test
    void getReferenceIds_BuildsCorrectUrlPerNodeId() throws Exception {
        String nodeId = "node-abc";
        String json = """
                {
                  "targetNodesEdges": [
                    { "node": { "nodeType": "Company", "referenceId": "ref-1" } }
                  ]
                }
                """;
        JsonNode body = objectMapper.readTree(json);

        ArgumentCaptor<String> urlCaptor = ArgumentCaptor.forClass(String.class);
        when(restTemplate.exchange(urlCaptor.capture(), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(body, HttpStatus.OK));

        service.getReferenceIds(CLIENT_ID, List.of(nodeId));

        assertThat(urlCaptor.getValue())
                .isEqualTo(PRODUCT_SERVICE_URL + "/v1/client/" + CLIENT_ID + "/PRODUCT/targetNodes?sourceNodeId=" + nodeId);
    }

    @Test
    void getReferenceIds_CollectsCompanyAndComponentReferenceIds() throws Exception {
        String json = """
                {
                  "targetNodesEdges": [
                    { "node": { "nodeType": "Company", "referenceId": "company-ref-1" } },
                    { "node": { "nodeType": "Component", "referenceId": "component-ref-1" } },
                    { "node": { "nodeType": "Location", "referenceId": "location-ref-1" } }
                  ]
                }
                """;
        JsonNode body = objectMapper.readTree(json);
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(body, HttpStatus.OK));

        List<String> result = service.getReferenceIds(CLIENT_ID, List.of("node-1"));

        assertThat(result).containsExactlyInAnyOrder("company-ref-1", "component-ref-1");
        assertThat(result).doesNotContain("location-ref-1");
    }

    @Test
    void getReferenceIds_IteratesAllNodeIds() throws Exception {
        String json1 = """
                { "targetNodesEdges": [ { "node": { "nodeType": "Company", "referenceId": "ref-a" } } ] }
                """;
        String json2 = """
                { "targetNodesEdges": [ { "node": { "nodeType": "Component", "referenceId": "ref-b" } } ] }
                """;
        when(restTemplate.exchange(
                eq(PRODUCT_SERVICE_URL + "/v1/client/" + CLIENT_ID + "/PRODUCT/targetNodes?sourceNodeId=node-1"),
                eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(objectMapper.readTree(json1), HttpStatus.OK));
        when(restTemplate.exchange(
                eq(PRODUCT_SERVICE_URL + "/v1/client/" + CLIENT_ID + "/PRODUCT/targetNodes?sourceNodeId=node-2"),
                eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(objectMapper.readTree(json2), HttpStatus.OK));

        List<String> result = service.getReferenceIds(CLIENT_ID, List.of("node-1", "node-2"));

        assertThat(result).containsExactlyInAnyOrder("ref-a", "ref-b");
    }

    @Test
    void getReferenceIds_ThrowsWhenResponseIsNotSuccessful() {
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR));

        assertThatThrownBy(() -> service.getReferenceIds(CLIENT_ID, List.of("node-1")))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Failed to fetch target nodes for nodeId");
    }

    @Test
    void getReferenceIds_ReturnsEmptyListWhenNoNodeIds() {
        List<String> result = service.getReferenceIds(CLIENT_ID, List.of());

        assertThat(result).isEmpty();
    }

    @Test
    void getReferenceIds_ReturnsEmptyListWhenTargetNodesEdgesIsNull() throws Exception {
        String json = "{}";
        JsonNode body = objectMapper.readTree(json);
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(body, HttpStatus.OK));

        List<String> result = service.getReferenceIds(CLIENT_ID, List.of("node-1"));

        assertThat(result).isEmpty();
    }

    // ------------------------------------------------------------------ getComponentByReferenceId

    @Test
    void getComponentByReferenceId_BuildsCorrectUrl() throws Exception {
        String referenceId = "sdx_cmpnt_001";
        String json = """
                {
                  "sdx_cmpnt_001": {
                    "attributes": {
                      "partNumber": "PN-123",
                      "criticality": "HIGH"
                    }
                  }
                }
                """;
        JsonNode body = objectMapper.readTree(json);
        ArgumentCaptor<String> urlCaptor = ArgumentCaptor.forClass(String.class);
        when(restTemplate.exchange(urlCaptor.capture(), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(body, HttpStatus.OK));

        service.getComponentByReferenceId(CLIENT_ID, referenceId);

        assertThat(urlCaptor.getValue())
                .isEqualTo(COMPONENT_BASE_URL + "/v1/client/" + CLIENT_ID + "/components/" + referenceId);
    }

    @Test
    void getComponentByReferenceId_ReturnsComponentOnSuccess() throws Exception {
        String referenceId = "sdx_cmpnt_001";
        String json = """
                {
                  "sdx_cmpnt_001": {
                    "attributes": {
                      "partNumber": "PN-123",
                      "criticality": "HIGH"
                    }
                  }
                }
                """;
        JsonNode body = objectMapper.readTree(json);
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(body, HttpStatus.OK));

        Optional<ExigerSCCComponentLookupResponse> result = service.getComponentByReferenceId(CLIENT_ID, referenceId);

        assertThat(result).isPresent();
        assertThat(result.get().getComponents().get(referenceId).getAttributes().getPartNumber()).isEqualTo("PN-123");
        assertThat(result.get().getComponents().get(referenceId).getAttributes().getCriticality()).isEqualTo("HIGH");
    }

    @Test
    void getComponentByReferenceId_ReturnsEmptyOnNotFound() {
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenThrow(HttpClientErrorException.create(HttpStatus.NOT_FOUND, "Not Found", null, null, null));

        Optional<ExigerSCCComponentLookupResponse> result = service.getComponentByReferenceId(CLIENT_ID, "sdx_cmpnt_missing");

        assertThat(result).isEmpty();
    }

    @Test
    void getComponentByReferenceId_ThrowsExigerExceptionOnServerError() {
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenThrow(HttpServerErrorException.create(HttpStatus.INTERNAL_SERVER_ERROR, "Server Error", null, null, null));

        assertThatThrownBy(() -> service.getComponentByReferenceId(CLIENT_ID, "sdx_cmpnt_001"))
                .isInstanceOf(ExigerServiceUnavailableException.class)
                .hasMessageContaining("component");
    }

    @Test
    void getComponentByReferenceId_ReturnsEmptyWhenBodyIsNull() {
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(null, HttpStatus.OK));

        Optional<ExigerSCCComponentLookupResponse> result = service.getComponentByReferenceId(CLIENT_ID, "sdx_cmpnt_001");

        assertThat(result).isEmpty();
    }

    // ------------------------------------------------------------------ getLocationByReferenceId

    @Test
    void getLocationByReferenceId_BuildsCorrectUrl() throws Exception {
        String referenceId = "sdx_loc_001";
        String json = """
                {
                  "sdx_loc_001": {
                    "unvalidatedLocationData": {
                      "country": "US",
                      "postCode": "10001"
                    }
                  }
                }
                """;
        JsonNode body = objectMapper.readTree(json);
        ArgumentCaptor<String> urlCaptor = ArgumentCaptor.forClass(String.class);
        when(restTemplate.exchange(urlCaptor.capture(), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(body, HttpStatus.OK));

        service.getLocationByReferenceId(CLIENT_ID, referenceId);

        assertThat(urlCaptor.getValue())
                .isEqualTo(COMPANY_BASE_URL + "/v1/client/" + CLIENT_ID + "/location/" + referenceId);
    }

    @Test
    void getLocationByReferenceId_ReturnsLocationOnSuccess() throws Exception {
        String referenceId = "sdx_loc_001";
        String json = """
                {
                  "sdx_loc_001": {
                    "unvalidatedLocationData": {
                      "country": "US",
                      "postCode": "10001"
                    }
                  }
                }
                """;
        JsonNode body = objectMapper.readTree(json);
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(body, HttpStatus.OK));

        Optional<ExigerSCCLocationLookupResponse> result = service.getLocationByReferenceId(CLIENT_ID, referenceId);

        assertThat(result).isPresent();
        assertThat(result.get().getLocations().get(referenceId).getUnvalidatedLocationData().getCountry()).isEqualTo("US");
        assertThat(result.get().getLocations().get(referenceId).getUnvalidatedLocationData().getPostCode()).isEqualTo("10001");
    }

    @Test
    void getLocationByReferenceId_ReturnsEmptyOn4xxClientError() {
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenThrow(HttpClientErrorException.create(HttpStatus.FORBIDDEN, "Forbidden", null, null, null));

        Optional<ExigerSCCLocationLookupResponse> result = service.getLocationByReferenceId(CLIENT_ID, "sdx_loc_missing");

        assertThat(result).isEmpty();
    }

    @Test
    void getLocationByReferenceId_ThrowsExigerExceptionOnServerError() {
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenThrow(HttpServerErrorException.create(HttpStatus.SERVICE_UNAVAILABLE, "Unavailable", null, null, null));

        assertThatThrownBy(() -> service.getLocationByReferenceId(CLIENT_ID, "sdx_loc_001"))
                .isInstanceOf(ExigerServiceUnavailableException.class)
                .hasMessageContaining("location");
    }

    // ------------------------------------------------------------------ getCompanyByReferenceId

    @Test
    void getCompanyByReferenceId_BuildsCorrectUrl() throws Exception {
        String referenceId = "sdx_cmpny_001";
        String json = """
                {
                  "sdx_cmpny_001": {
                    "unvalidatedCompanyData": {
                      "name": "Acme Corp",
                      "country": "US"
                    }
                  }
                }
                """;
        JsonNode body = objectMapper.readTree(json);
        ArgumentCaptor<String> urlCaptor = ArgumentCaptor.forClass(String.class);
        when(restTemplate.exchange(urlCaptor.capture(), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(body, HttpStatus.OK));

        service.getCompanyByReferenceId(CLIENT_ID, referenceId);

        assertThat(urlCaptor.getValue())
                .isEqualTo(COMPANY_BASE_URL + "/v1/client/" + CLIENT_ID + "/company/" + referenceId);
    }

    @Test
    void getCompanyByReferenceId_ReturnsCompanyOnSuccess() throws Exception {
        String referenceId = "sdx_cmpny_001";
        String json = """
                {
                  "sdx_cmpny_001": {
                    "unvalidatedCompanyData": {
                      "name": "Acme Corp",
                      "country": "US"
                    }
                  }
                }
                """;
        JsonNode body = objectMapper.readTree(json);
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenReturn(new ResponseEntity<>(body, HttpStatus.OK));

        Optional<ExigerSCCCompanyLookupResponse> result = service.getCompanyByReferenceId(CLIENT_ID, referenceId);

        assertThat(result).isPresent();
        assertThat(result.get().getCompanies().get(referenceId).getUnvalidatedCompanyData().getName()).isEqualTo("Acme Corp");
        assertThat(result.get().getCompanies().get(referenceId).getUnvalidatedCompanyData().getCountry()).isEqualTo("US");
    }

    @Test
    void getCompanyByReferenceId_ReturnsEmptyOn4xxClientError() {
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenThrow(HttpClientErrorException.create(HttpStatus.NOT_FOUND, "Not Found", null, null, null));

        Optional<ExigerSCCCompanyLookupResponse> result = service.getCompanyByReferenceId(CLIENT_ID, "sdx_cmpny_missing");

        assertThat(result).isEmpty();
    }

    @Test
    void getCompanyByReferenceId_ThrowsExigerExceptionOnServerError() {
        when(restTemplate.exchange(any(String.class), eq(HttpMethod.GET), any(HttpEntity.class), eq(JsonNode.class)))
                .thenThrow(HttpServerErrorException.create(HttpStatus.INTERNAL_SERVER_ERROR, "Error", null, null, null));

        assertThatThrownBy(() -> service.getCompanyByReferenceId(CLIENT_ID, "sdx_cmpny_001"))
                .isInstanceOf(ExigerServiceUnavailableException.class)
                .hasMessageContaining("company");
    }

    // ------------------------------------------------------------------ auth token validation

    @Test
    void getComponentByReferenceId_ThrowsWhenAccessTokenIsBlank() {
        ExigerAuthToken blankToken = new ExigerAuthToken();
        blankToken.setAccessToken("  ");
        Mockito.doReturn(blankToken).when(authService).getExigerAuthToken();
        Mockito.doReturn(blankToken).when(exigerAuthService).getExigerAuthToken();

        assertThatThrownBy(() -> service.getComponentByReferenceId(CLIENT_ID, "sdx_cmpnt_001"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Exiger auth token is missing");
    }

    @Test
    void getComponentByReferenceId_ThrowsWhenAccessTokenIsNull() {
        ExigerAuthToken nullToken = new ExigerAuthToken();
        nullToken.setAccessToken(null);
        Mockito.doReturn(nullToken).when(authService).getExigerAuthToken();
        Mockito.doReturn(nullToken).when(exigerAuthService).getExigerAuthToken();

        assertThatThrownBy(() -> service.getComponentByReferenceId(CLIENT_ID, "sdx_cmpnt_001"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Exiger auth token is missing");
    }
}

