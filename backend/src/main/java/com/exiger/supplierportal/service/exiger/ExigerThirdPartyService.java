package com.exiger.supplierportal.service.exiger;


import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;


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

import com.exiger.supplierportal.dto.clientsupplier.response.ExigerThirdPartyDataResponse;
import com.exiger.supplierportal.exception.ExigerServiceUnavailableException;
import com.fasterxml.jackson.databind.JsonNode;


@Service
@RequiredArgsConstructor
public class ExigerThirdPartyService {

   private final RestTemplate restTemplate;
   private final ExigerAuthService authService;


   @Value("${exiger.api.base-url}")
   private String exigerApiBaseUrl;


   public ExigerThirdPartyDataResponse getThirdPartiesAction(long id) {
       String endpoint = getRequiredBaseUrl() + "/v1/reports/thirdparties";
       String accessToken = getRequiredAccessToken();


       Map<String, Object> bodyParams = new HashMap<>();
       bodyParams.put("clientId", id);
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
