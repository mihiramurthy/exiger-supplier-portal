package com.exiger.supplierportal.service.exiger;


import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;


import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestTemplate;


@Service
@RequiredArgsConstructor
public class ExigerThirdPartyService {
   private final RestTemplate restTemplate;
   private final ExigerAuthService authService;


   @Value("${exiger.api.base-url:https://insightapistaging.exiger.com/api}")
   private String exigerApiBaseUrl;


   public List<Map<String, Object>> getThirdPartiesAction() {
       if (exigerApiBaseUrl == null || exigerApiBaseUrl.isBlank()) {
           throw new IllegalArgumentException("Exiger API base URL is not configured");
       }


       String accessToken = authService.getExigerAuthToken().getAccessToken();
       if (accessToken == null || accessToken.isBlank()) {
           throw new IllegalArgumentException("Exiger auth token is missing");
       }


       String endpoint = exigerApiBaseUrl + "/v1/reports/thirdparties";


       Map<String, Object> bodyParams = new HashMap<>();
       bodyParams.put("clientId", 5050);
       bodyParams.put("pageNumber", 1);


       HttpHeaders headers = new HttpHeaders();
       headers.setContentType(MediaType.APPLICATION_JSON);
       headers.setAccept(Collections.singletonList(MediaType.APPLICATION_JSON));
       headers.setBearerAuth(accessToken);


       HttpEntity<Map<String, Object>> request = new HttpEntity<>(bodyParams, headers);


       try {
           ResponseEntity<ThirdPartiesResponse> response = restTemplate.exchange(
                   endpoint,
                   HttpMethod.POST,
                   request,
                   ThirdPartiesResponse.class
           );


           ThirdPartiesResponse payload = response.getBody();
           if (payload == null || payload.getData() == null) {
               return Collections.emptyList();
           }


           return payload.getData();
       } catch (HttpClientErrorException | HttpServerErrorException e) {
           throw new IllegalArgumentException("Exiger API call failed: " + e.getStatusCode());
       } catch (Exception e) {
           throw new IllegalArgumentException("Exiger API call failed");
       }
   }


   @Data
   static class ThirdPartiesResponse {
       private List<Map<String, Object>> data;
       private int page;
       private int records;
       private int total;
   }
}