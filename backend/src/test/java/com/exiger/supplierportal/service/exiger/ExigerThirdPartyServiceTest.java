package com.exiger.supplierportal.service.exiger;

import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCCompanyLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCComponentLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCLocationLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerThirdPartyDataResponse;
import com.exiger.supplierportal.model.ExigerAuthToken;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Unit tests for ExigerThirdPartyService, focused on the resolveReferenceKind
 * branch logic (sdx_cmpnt_ / sdx_loc_ / sdx_cmpny_ prefixes, nodeType
 * fallback, and referenceType fallback).
 */
@ExtendWith(MockitoExtension.class)
class ExigerThirdPartyServiceTest {

    private static final String CLIENT_ID = "client-001";
    private static final String BASE_URL = "https://api.exiger.test";
    private static final String ACCESS_TOKEN = "test-token";

    @Mock
    private RestTemplate restTemplate;

    @Mock
    private ExigerAuthService authService;

    @Mock
    private ExigerSCCService exigerSCCService;

    @InjectMocks
    private ExigerThirdPartyService service;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(service, "exigerApiBaseUrl", BASE_URL);

        ExigerAuthToken token = new ExigerAuthToken();
        token.setAccessToken(ACCESS_TOKEN);
        when(authService.getExigerAuthToken()).thenReturn(token);
    }

    // ------------------------------------------------------------------ helpers

    private void mockThirdPartyResponse(Map<String, Object> row) {
        ExigerThirdPartyDataResponse body = new ExigerThirdPartyDataResponse();
        body.setData(List.of(row));

        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(), eq(ExigerThirdPartyDataResponse.class)))
                .thenReturn(new ResponseEntity<>(body, HttpStatus.OK));
    }

    private Map<String, Object> rowWithReferenceId(String referenceId) {
        Map<String, Object> row = new HashMap<>();
        row.put("referenceId", referenceId);
        return row;
    }

    private Map<String, Object> rowWithNodeType(String referenceId, String nodeType) {
        Map<String, Object> row = rowWithReferenceId(referenceId);
        Map<String, Object> node = new HashMap<>();
        node.put("nodeType", nodeType);
        row.put("node", node);
        return row;
    }

    private Map<String, Object> rowWithReferenceType(String referenceId, String referenceType) {
        Map<String, Object> row = rowWithReferenceId(referenceId);
        row.put("referenceType", referenceType);
        return row;
    }

    private ExigerSCCLocationLookupResponse locationLookupWithCompanyId(String locationId, String companyId) {
        ExigerSCCLocationLookupResponse response = new ExigerSCCLocationLookupResponse();
        ExigerSCCLocationLookupResponse.LocationEnvelope envelope = new ExigerSCCLocationLookupResponse.LocationEnvelope();
        ExigerSCCLocationLookupResponse.Location location = new ExigerSCCLocationLookupResponse.Location();
        location.setCompanyId(companyId);
        envelope.setLocation(location);
        response.getLocations().put(locationId, envelope);
        return response;
    }

    // ------------------------------------------------------------------ prefix tests

    @Test
    void resolveReferenceKind_ComponentPrefix_CallsGetComponent() {
        String referenceId = "sdx_cmpnt_12345";
        mockThirdPartyResponse(rowWithReferenceId(referenceId));
        when(exigerSCCService.getComponentByReferenceId(CLIENT_ID, referenceId))
            .thenReturn(Optional.of(new ExigerSCCComponentLookupResponse()));

        service.getThirdPartiesAction(CLIENT_ID);

        verify(exigerSCCService).getComponentByReferenceId(CLIENT_ID, referenceId);
        verify(exigerSCCService, never()).getLocationByReferenceId(anyString(), anyString());
        verify(exigerSCCService, never()).getCompanyByReferenceId(anyString(), anyString());
    }

    @Test
    void resolveReferenceKind_ComponentPrefixUppercase_CallsGetComponent() {
        String referenceId = "SDX_CMPNT_99999";
        mockThirdPartyResponse(rowWithReferenceId(referenceId));
        when(exigerSCCService.getComponentByReferenceId(CLIENT_ID, referenceId))
                .thenReturn(Optional.empty());

        service.getThirdPartiesAction(CLIENT_ID);

        verify(exigerSCCService).getComponentByReferenceId(CLIENT_ID, referenceId);
        verify(exigerSCCService, never()).getLocationByReferenceId(anyString(), anyString());
        verify(exigerSCCService, never()).getCompanyByReferenceId(anyString(), anyString());
    }

    @Test
    void resolveReferenceKind_LocationPrefix_CallsGetLocation() {
        String referenceId = "sdx_loc_99999";
        mockThirdPartyResponse(rowWithReferenceId(referenceId));
        when(exigerSCCService.getLocationByReferenceId(CLIENT_ID, referenceId))
                .thenReturn(Optional.empty());

        service.getThirdPartiesAction(CLIENT_ID);

        verify(exigerSCCService).getLocationByReferenceId(CLIENT_ID, referenceId);
        verify(exigerSCCService, never()).getComponentByReferenceId(anyString(), anyString());
        verify(exigerSCCService, never()).getCompanyByReferenceId(anyString(), anyString());
    }

    @Test
    void resolveReferenceKind_LocationPrefix_WhenLocationHasCompany_AlsoCallsGetCompany() {
        String referenceId = "sdx_loc_ABC";
        String companyId = "sdx_cmpny_XYZ";
        ExigerSCCLocationLookupResponse locationLookup = locationLookupWithCompanyId(referenceId, companyId);

        mockThirdPartyResponse(rowWithReferenceId(referenceId));
        when(exigerSCCService.getLocationByReferenceId(CLIENT_ID, referenceId))
            .thenReturn(Optional.of(locationLookup));
        when(exigerSCCService.getCompanyByReferenceId(CLIENT_ID, companyId))
                .thenReturn(Optional.empty());

        service.getThirdPartiesAction(CLIENT_ID);

        verify(exigerSCCService).getLocationByReferenceId(CLIENT_ID, referenceId);
        verify(exigerSCCService).getCompanyByReferenceId(CLIENT_ID, companyId);
        verify(exigerSCCService, never()).getComponentByReferenceId(anyString(), anyString());
    }

    @Test
    void resolveReferenceKind_CompanyPrefix_CallsGetCompany() {
        String referenceId = "sdx_cmpny_77777";
        mockThirdPartyResponse(rowWithReferenceId(referenceId));
        when(exigerSCCService.getCompanyByReferenceId(CLIENT_ID, referenceId))
            .thenReturn(Optional.of(new ExigerSCCCompanyLookupResponse()));

        service.getThirdPartiesAction(CLIENT_ID);

        verify(exigerSCCService).getCompanyByReferenceId(CLIENT_ID, referenceId);
        verify(exigerSCCService, never()).getComponentByReferenceId(anyString(), anyString());
        verify(exigerSCCService, never()).getLocationByReferenceId(anyString(), anyString());
    }

    // ------------------------------------------------------------------ nodeType fallback tests

    @Test
    void resolveReferenceKind_NodeTypeProduct_CallsGetComponent() {
        String referenceId = "unknown-ref-001";
        mockThirdPartyResponse(rowWithNodeType(referenceId, "PRODUCT"));
        when(exigerSCCService.getComponentByReferenceId(CLIENT_ID, referenceId))
                .thenReturn(Optional.empty());

        service.getThirdPartiesAction(CLIENT_ID);

        verify(exigerSCCService).getComponentByReferenceId(CLIENT_ID, referenceId);
        verify(exigerSCCService, never()).getLocationByReferenceId(anyString(), anyString());
    }

    @Test
    void resolveReferenceKind_NodeTypeComponent_CallsGetComponent() {
        String referenceId = "unknown-ref-002";
        mockThirdPartyResponse(rowWithNodeType(referenceId, "COMPONENT"));
        when(exigerSCCService.getComponentByReferenceId(CLIENT_ID, referenceId))
                .thenReturn(Optional.empty());

        service.getThirdPartiesAction(CLIENT_ID);

        verify(exigerSCCService).getComponentByReferenceId(CLIENT_ID, referenceId);
        verify(exigerSCCService, never()).getLocationByReferenceId(anyString(), anyString());
    }

    @Test
    void resolveReferenceKind_NodeTypeCompany_CallsGetLocation() {
        String referenceId = "unknown-ref-003";
        mockThirdPartyResponse(rowWithNodeType(referenceId, "COMPANY"));
        when(exigerSCCService.getLocationByReferenceId(CLIENT_ID, referenceId))
                .thenReturn(Optional.empty());

        service.getThirdPartiesAction(CLIENT_ID);

        verify(exigerSCCService).getLocationByReferenceId(CLIENT_ID, referenceId);
        verify(exigerSCCService, never()).getComponentByReferenceId(anyString(), anyString());
    }

    @Test
    void resolveReferenceKind_NodeTypeLocation_CallsGetLocation() {
        String referenceId = "unknown-ref-004";
        mockThirdPartyResponse(rowWithNodeType(referenceId, "LOCATION"));
        when(exigerSCCService.getLocationByReferenceId(CLIENT_ID, referenceId))
                .thenReturn(Optional.empty());

        service.getThirdPartiesAction(CLIENT_ID);

        verify(exigerSCCService).getLocationByReferenceId(CLIENT_ID, referenceId);
        verify(exigerSCCService, never()).getComponentByReferenceId(anyString(), anyString());
    }

    // ------------------------------------------------------------------ referenceType fallback tests

    @Test
    void resolveReferenceKind_ReferenceTypeContainsComponent_CallsGetComponent() {
        String referenceId = "unknown-ref-005";
        mockThirdPartyResponse(rowWithReferenceType(referenceId, "COMPONENT_TYPE"));
        when(exigerSCCService.getComponentByReferenceId(CLIENT_ID, referenceId))
                .thenReturn(Optional.empty());

        service.getThirdPartiesAction(CLIENT_ID);

        verify(exigerSCCService).getComponentByReferenceId(CLIENT_ID, referenceId);
        verify(exigerSCCService, never()).getLocationByReferenceId(anyString(), anyString());
    }

    @Test
    void resolveReferenceKind_ReferenceTypeContainsCompany_CallsGetLocation() {
        String referenceId = "unknown-ref-006";
        mockThirdPartyResponse(rowWithReferenceType(referenceId, "COMPANY_REF"));
        when(exigerSCCService.getLocationByReferenceId(CLIENT_ID, referenceId))
                .thenReturn(Optional.empty());

        service.getThirdPartiesAction(CLIENT_ID);

        verify(exigerSCCService).getLocationByReferenceId(CLIENT_ID, referenceId);
        verify(exigerSCCService, never()).getComponentByReferenceId(anyString(), anyString());
    }

    @Test
    void resolveReferenceKind_ReferenceTypeContainsLocation_CallsGetLocation() {
        String referenceId = "unknown-ref-007";
        mockThirdPartyResponse(rowWithReferenceType(referenceId, "location_entity"));
        when(exigerSCCService.getLocationByReferenceId(CLIENT_ID, referenceId))
                .thenReturn(Optional.empty());

        service.getThirdPartiesAction(CLIENT_ID);

        verify(exigerSCCService).getLocationByReferenceId(CLIENT_ID, referenceId);
        verify(exigerSCCService, never()).getComponentByReferenceId(anyString(), anyString());
    }

    // ------------------------------------------------------------------ UNKNOWN fallback tests

    @Test
    void resolveReferenceKind_Unknown_TriesComponentThenLocation() {
        String referenceId = "completely-unknown-ref";
        mockThirdPartyResponse(rowWithReferenceId(referenceId));
        when(exigerSCCService.getComponentByReferenceId(CLIENT_ID, referenceId))
                .thenReturn(Optional.empty());
        when(exigerSCCService.getLocationByReferenceId(CLIENT_ID, referenceId))
                .thenReturn(Optional.empty());

        service.getThirdPartiesAction(CLIENT_ID);

        verify(exigerSCCService).getComponentByReferenceId(CLIENT_ID, referenceId);
        verify(exigerSCCService).getLocationByReferenceId(CLIENT_ID, referenceId);
    }

    @Test
    void resolveReferenceKind_Unknown_WhenComponentFound_DoesNotCallLocation() {
        String referenceId = "completely-unknown-ref";
        mockThirdPartyResponse(rowWithReferenceId(referenceId));
        when(exigerSCCService.getComponentByReferenceId(CLIENT_ID, referenceId))
            .thenReturn(Optional.of(new ExigerSCCComponentLookupResponse()));

        service.getThirdPartiesAction(CLIENT_ID);

        verify(exigerSCCService).getComponentByReferenceId(CLIENT_ID, referenceId);
        verify(exigerSCCService, never()).getLocationByReferenceId(anyString(), anyString());
    }

    // ------------------------------------------------------------------ edge case tests

    @Test
    void resolveReferenceKind_NullReferenceId_SkipsEnrichment() {
        Map<String, Object> row = new HashMap<>();
        row.put("referenceId", null);
        mockThirdPartyResponse(row);

        service.getThirdPartiesAction(CLIENT_ID);

        verify(exigerSCCService, never()).getComponentByReferenceId(anyString(), anyString());
        verify(exigerSCCService, never()).getLocationByReferenceId(anyString(), anyString());
        verify(exigerSCCService, never()).getCompanyByReferenceId(anyString(), anyString());
    }

    @Test
    void resolveReferenceKind_BlankReferenceId_SkipsEnrichment() {
        Map<String, Object> row = new HashMap<>();
        row.put("referenceId", "   ");
        mockThirdPartyResponse(row);

        service.getThirdPartiesAction(CLIENT_ID);

        verify(exigerSCCService, never()).getComponentByReferenceId(anyString(), anyString());
        verify(exigerSCCService, never()).getLocationByReferenceId(anyString(), anyString());
        verify(exigerSCCService, never()).getCompanyByReferenceId(anyString(), anyString());
    }

    @Test
    void resolveReferenceKind_ComponentPrefix_EnrichesRowWithComponentDetails() {
        String referenceId = "sdx_cmpnt_ABC";
        Map<String, Object> row = rowWithReferenceId(referenceId);
        mockThirdPartyResponse(row);

        ExigerSCCComponentLookupResponse component = new ExigerSCCComponentLookupResponse();
        when(exigerSCCService.getComponentByReferenceId(CLIENT_ID, referenceId))
                .thenReturn(Optional.of(component));

        ExigerThirdPartyDataResponse result = service.getThirdPartiesAction(CLIENT_ID);

        assertThat(result.getData()).hasSize(1);
        assertThat(result.getData().get(0)).containsKey("componentDetails");
        assertThat(result.getData().get(0).get("componentDetails")).isSameAs(component);
    }

    @Test
    void resolveReferenceKind_CompanyPrefix_EnrichesRowWithCompanyDetails() {
        String referenceId = "sdx_cmpny_ABC";
        Map<String, Object> row = rowWithReferenceId(referenceId);
        mockThirdPartyResponse(row);

        ExigerSCCCompanyLookupResponse company = new ExigerSCCCompanyLookupResponse();
        when(exigerSCCService.getCompanyByReferenceId(CLIENT_ID, referenceId))
                .thenReturn(Optional.of(company));

        ExigerThirdPartyDataResponse result = service.getThirdPartiesAction(CLIENT_ID);

        assertThat(result.getData()).hasSize(1);
        assertThat(result.getData().get(0)).containsKey("companyDetails");
        assertThat(result.getData().get(0).get("companyDetails")).isSameAs(company);
    }
}
