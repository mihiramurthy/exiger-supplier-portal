package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.clientsupplier.request.InviteRequest;
import com.exiger.supplierportal.dto.clientsupplier.request.AdminInviteRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestTemplate;

/**
 * Service for handling admin invite operations that interact with external Exiger API.
 * Makes HTTP calls to send invitation emails via the Exiger API endpoint.
 */
@Service
@RequiredArgsConstructor
public class AdminInviteService {

    private final RestTemplate restTemplate;

    @Value("${exiger.api.url:}")
    private String exigerApiUrl;

    @Value("${exiger.api.token:}")
    private String exigerApiToken;

    /**
     * Creates an admin invite by calling the Exiger API to send an invitation email.
     *
     * @param request The invite request containing clientId, supplierId, and supplierEmail
     * @return true if the API call was successful (2xx status), false otherwise
     */
    public boolean createAdminInvite(InviteRequest request) {
        if (exigerApiUrl == null || exigerApiUrl.isEmpty()) {
            return false;
        }

        try {
            // Prepare request body
            AdminInviteRequest requestBody = new AdminInviteRequest();
            requestBody.setClientId(request.getClientId());
            requestBody.setSupplierId(request.getSupplierId());
            requestBody.setSupplierEmail(request.getSupplierEmail());
            requestBody.setUserRole(request.getUserRole());

            // Prepare HTTP headers
            HttpHeaders headers = new HttpHeaders();
            headers.set("Content-Type", "application/json");
            headers.set("Accept", "application/json");
            
            // Add API token if configured
            if (exigerApiToken != null && !exigerApiToken.isEmpty()) {
                headers.set("Authorization", "Bearer " + exigerApiToken);
            }

            HttpEntity<AdminInviteRequest> httpRequest = new HttpEntity<>(requestBody, headers);

            // Make API call to Exiger API
            ResponseEntity<Boolean> response = restTemplate.exchange(
                    exigerApiUrl,
                    HttpMethod.POST,
                    httpRequest,
                    boolean.class // Return type from OneExiger API
            );

            // Check if response is successful (2xx status)
            return response.getStatusCode().is2xxSuccessful();

        } catch (HttpClientErrorException | HttpServerErrorException e) {
            return false;
        } catch (Exception e) {
            return false;
        }
    }
}
