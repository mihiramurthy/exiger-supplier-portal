package com.exiger.supplierportal.service.exiger;

import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCCompanyLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCComponentLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCLocationLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerThirdPartyDataResponse;
import com.exiger.supplierportal.exception.ExigerServiceUnavailableException;
import com.fasterxml.jackson.databind.JsonNode;
import lombok.RequiredArgsConstructor;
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

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ExigerThirdPartyService {

   private final RestTemplate restTemplate;
   private final ExigerAuthService authService;
   private final ExigerSCCService exigerSCCService;

   @Value("${exiger.api.base-url}")
   private String exigerApiBaseUrl;

    private enum ReferenceKind {
        COMPONENT,
        LOCATION,
        COMPANY,
        UNKNOWN
    }

   public ExigerThirdPartyDataResponse getThirdPartiesAction(String clientId) {
       String endpoint = getRequiredBaseUrl() + "/v1/reports/thirdparties";
       String accessToken = getRequiredAccessToken();

       Map<String, Object> bodyParams = new HashMap<>();
       bodyParams.put("clientId", clientId);
       bodyParams.put("pageNumber", 1);

       HttpHeaders headers = buildJsonHeaders(accessToken);
       HttpEntity<Map<String, Object>> request = new HttpEntity<>(bodyParams, headers);

       try {
           ResponseEntity<ExigerThirdPartyDataResponse> response = restTemplate.exchange(
                   endpoint,
                   HttpMethod.POST,
                   request,
                   ExigerThirdPartyDataResponse.class
           );

           ExigerThirdPartyDataResponse payload = response.getBody();
           if (payload == null || payload.getData() == null) {
               ExigerThirdPartyDataResponse emptyResponse = new ExigerThirdPartyDataResponse();
               emptyResponse.setData(Collections.emptyList());
               return emptyResponse;
           }

           enrichReferenceData(payload.getData(), clientId);

           return payload;
       } catch (HttpStatusCodeException e) {
           throw new ExigerServiceUnavailableException("Exiger API call failed: " + e.getStatusCode());
       } catch (RestClientException e) {
           throw new ExigerServiceUnavailableException("Exiger API call failed", e);
       }
   }

   public JsonNode getThirdPartyById(long thirdPartyId) {
        String url = getRequiredBaseUrl() + "/v2/thirdparty/" + thirdPartyId;
        String accessToken = getRequiredAccessToken();
        HttpEntity<Void> request = new HttpEntity<>(buildJsonHeaders(accessToken));

        try {
            ResponseEntity<JsonNode> response = restTemplate.exchange(url, HttpMethod.GET, request, JsonNode.class);
            if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
                throw new ExigerServiceUnavailableException("Exiger API returned an invalid response for third-party lookup");
            }
            return response.getBody();
        } catch (HttpStatusCodeException ex) {
            if (ex.getStatusCode().is4xxClientError()) {
                throw new IllegalArgumentException("Invalid third-party ID provided");
            }
            throw new ExigerServiceUnavailableException("Exiger API service unavailable", ex);
        } catch (RestClientException ex) {
            throw new ExigerServiceUnavailableException("Failed to call Exiger API", ex);
        }
    }

    private void enrichReferenceData(List<Map<String, Object>> rows, String clientId) {
        Map<String, Optional<ExigerSCCComponentLookupResponse>> componentCache = new HashMap<>();
        Map<String, Optional<ExigerSCCLocationLookupResponse>> locationCache = new HashMap<>();
        Map<String, Optional<ExigerSCCCompanyLookupResponse>> companyCache = new HashMap<>();

        for (Map<String, Object> row : rows) {
            String referenceId = getValueIgnoreCase(row, "referenceId");
            if (referenceId == null || referenceId.isBlank()) {
                continue;
            }

            ReferenceKind referenceKind = resolveReferenceKind(row, referenceId);

            if (referenceKind == ReferenceKind.COMPONENT) {
                cachedComponent(clientId, referenceId, componentCache)
                        .ifPresent(component -> row.put("componentDetails", component));
                continue;
            }

            if (referenceKind == ReferenceKind.LOCATION) {
                enrichLocationAndCompanyData(row, clientId, referenceId, locationCache, companyCache);
                continue;
            }

            if (referenceKind == ReferenceKind.COMPANY) {
                cachedCompany(clientId, referenceId, companyCache)
                        .ifPresent(company -> row.put("companyDetails", company));
                continue;
            }

            var componentData = cachedComponent(clientId, referenceId, componentCache);
            componentData.ifPresent(component -> row.put("componentDetails", component));

            if (componentData.isEmpty()) {
                enrichLocationAndCompanyData(row, clientId, referenceId, locationCache, companyCache);
            }
        }
    }

    private void enrichLocationAndCompanyData(
            Map<String, Object> row,
            String clientId,
            String locationReferenceId,
            Map<String, Optional<ExigerSCCLocationLookupResponse>> locationCache,
            Map<String, Optional<ExigerSCCCompanyLookupResponse>> companyCache) {
        Optional<ExigerSCCLocationLookupResponse> locationData = cachedLocation(clientId, locationReferenceId, locationCache);
        if (locationData.isEmpty()) {
            return;
        }

        ExigerSCCLocationLookupResponse locationLookup = locationData.get();
        row.put("locationDetails", locationLookup);

        ExigerSCCLocationLookupResponse.LocationEnvelope locationEnvelope =
                locationLookup.getLocations().get(locationReferenceId);
        if (locationEnvelope == null || locationEnvelope.getLocation() == null) {
            return;
        }

        String companyId = locationEnvelope.getLocation().getCompanyId();
        if (companyId == null || companyId.isBlank()) {
            return;
        }

        cachedCompany(clientId, companyId, companyCache)
                .ifPresent(company -> row.put("companyDetails", company));
    }

    private Optional<ExigerSCCComponentLookupResponse> cachedComponent(
            String clientId,
            String referenceId,
            Map<String, Optional<ExigerSCCComponentLookupResponse>> cache) {
        return cache.computeIfAbsent(referenceId, id -> exigerSCCService.getComponentByReferenceId(clientId, id));
    }

    private Optional<ExigerSCCLocationLookupResponse> cachedLocation(
            String clientId,
            String referenceId,
            Map<String, Optional<ExigerSCCLocationLookupResponse>> cache) {
        return cache.computeIfAbsent(referenceId, id -> exigerSCCService.getLocationByReferenceId(clientId, id));
    }

    private Optional<ExigerSCCCompanyLookupResponse> cachedCompany(
            String clientId,
            String referenceId,
            Map<String, Optional<ExigerSCCCompanyLookupResponse>> cache) {
        return cache.computeIfAbsent(referenceId, id -> exigerSCCService.getCompanyByReferenceId(clientId, id));
    }

    private ReferenceKind resolveReferenceKind(Map<String, Object> row, String referenceId) {
        if (referenceId == null || referenceId.isBlank()) {
            return ReferenceKind.UNKNOWN;
        }

        String normalizedReferenceId = referenceId.toLowerCase(Locale.ROOT);
        if (normalizedReferenceId.startsWith("sdx_cmpnt_")) {
            return ReferenceKind.COMPONENT;
        }
        if (normalizedReferenceId.startsWith("sdx_loc_")) {
            return ReferenceKind.LOCATION;
        }
        if (normalizedReferenceId.startsWith("sdx_cmpny_")) {
            return ReferenceKind.COMPANY;
        }

        String nodeType = getNodeType(row);
        if ("PRODUCT".equalsIgnoreCase(nodeType) || "COMPONENT".equalsIgnoreCase(nodeType)) {
            return ReferenceKind.COMPONENT;
        }
        if ("COMPANY".equalsIgnoreCase(nodeType) || "LOCATION".equalsIgnoreCase(nodeType)) {
            return ReferenceKind.LOCATION;
        }

        String referenceType = getValueIgnoreCase(row, "referenceType", "entityType", "type", "objectType");
        if (isComponentReference(referenceType)) {
            return ReferenceKind.COMPONENT;
        }
        if (isLocationOrCompanyReference(referenceType)) {
            return ReferenceKind.LOCATION;
        }
        return ReferenceKind.UNKNOWN;
    }

    private String getNodeType(Map<String, Object> row) {
        Object nodeValue = row.get("node");
        if (!(nodeValue instanceof Map<?, ?> nodeMap)) {
            return null;
        }
        Object nodeTypeValue = nodeMap.get("nodeType");
        if (nodeTypeValue == null) {
            return null;
        }
        return String.valueOf(nodeTypeValue).trim();
    }

    private String getValueIgnoreCase(Map<String, Object> row, String... keys) {
        for (String key : keys) {
            for (Map.Entry<String, Object> entry : row.entrySet()) {
                if (!entry.getKey().equalsIgnoreCase(key)) {
                    continue;
                }
                Object value = entry.getValue();
                if (value == null) {
                    return null;
                }
                return String.valueOf(value).trim();
            }
        }
        return null;
    }

    private boolean isComponentReference(String referenceType) {
        if (referenceType == null || referenceType.isBlank()) {
            return false;
        }
        String normalizedType = referenceType.toLowerCase();
        return normalizedType.contains("component");
    }

    private boolean isLocationOrCompanyReference(String referenceType) {
        if (referenceType == null || referenceType.isBlank()) {
            return false;
        }
        String normalizedType = referenceType.toLowerCase();
        return normalizedType.contains("company") || normalizedType.contains("location");
    }

    private HttpHeaders buildJsonHeaders(String accessToken) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setAccept(List.of(MediaType.APPLICATION_JSON));
        return headers;
    }

    private String getRequiredBaseUrl() {
        if (exigerApiBaseUrl == null || exigerApiBaseUrl.isBlank()) {
            throw new IllegalArgumentException("Exiger API base URL is not configured");
        }
        return exigerApiBaseUrl;
    }

    private String getRequiredAccessToken() {
        String accessToken = authService.getExigerAuthToken().getAccessToken();
        if (accessToken == null || accessToken.isBlank()) {
            throw new IllegalArgumentException("Exiger auth token is missing");
        }
        return accessToken;
    }
}
