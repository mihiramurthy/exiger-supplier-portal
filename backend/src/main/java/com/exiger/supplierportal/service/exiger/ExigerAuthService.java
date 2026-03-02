package com.exiger.supplierportal.service.exiger;

import com.exiger.supplierportal.model.ExigerAuthToken;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.util.List;

@Service
public class ExigerAuthService {

    private static final String TOKEN_URL =
        "https://exigertrust.exiger.com/oauth2/aus1o6xrd5rQebYhn358/v1/token";

    @Value("${exiger.client-id}")
    private String clientId;

    @Value("${exiger.client-secret}")
    private String clientSecret;

    private final RestTemplate restTemplate;
    private ExigerAuthToken cachedToken;

    public ExigerAuthService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public synchronized ExigerAuthToken getExigerAuthToken() {
        if (cachedToken == null || cachedToken.isExpired()) {
            cachedToken = fetchNewToken();
        }
        return cachedToken;
    }

    private ExigerAuthToken fetchNewToken() {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
        headers.setAccept(List.of(MediaType.APPLICATION_JSON));

        MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
        body.add("grant_type", "client_credentials");
        body.add("client_id", clientId);
        body.add("client_secret", clientSecret);
        body.add("scope", "api-insight");

        HttpEntity<MultiValueMap<String, String>> request = new HttpEntity<>(body, headers);

        ResponseEntity<ExigerAuthToken> response = restTemplate.exchange(
            TOKEN_URL,
            HttpMethod.POST,
            request,
            ExigerAuthToken.class
        );

        if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
            throw new RuntimeException("Token request failed: " + response.getStatusCode());
        }

        ExigerAuthToken token = response.getBody();
        token.setFetchedAt(Instant.now());
        return token;
    }
}