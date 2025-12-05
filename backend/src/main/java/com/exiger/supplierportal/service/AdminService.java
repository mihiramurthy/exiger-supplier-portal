package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.clientsupplier.request.AdminUserRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.AdminUserResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.InviteResponse;
import com.exiger.supplierportal.model.UserAccess;
import com.exiger.supplierportal.model.UserAccount;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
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
public class AdminService {
    private final UserAccessService userAccessService;
    private final RestTemplate restTemplate;

    @Value("${exiger.api.url:}")
    private String exigerApiUrl;

    @Value("${exiger.api.token:}")
    private String exigerApiToken;

    /**
     * Creates an admin invite by calling the Exiger API to send an invitation email.
     *
     * @param tokenRequest The invite request containing clientId, supplierId, and supplierEmail
     * @return true if the API call was successful (2xx status), false otherwise
     */
    public boolean createAdminInvite(InviteResponse tokenRequest) {
        if (exigerApiUrl == null || exigerApiUrl.isEmpty()) {
            return false;
        }

        try {
            // Prepare HTTP headers
            HttpHeaders headers = new HttpHeaders();
            headers.set("Content-Type", "application/json");
            headers.set("Accept", "application/json");
            
            // Add API token if configured
            if (exigerApiToken != null && !exigerApiToken.isEmpty()) {
                headers.set("Authorization", "Bearer " + exigerApiToken);
            }

            HttpEntity<InviteResponse> httpRequest = new HttpEntity<>(tokenRequest, headers);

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

    /**
     * Gets all user account and access information that have access to a client-supplier relationship
     * @param request clientSupplierId
     * @param pageable Pageable object for pagination
     * @return Page of AdminUserResponse, which contains user access info (e.g. role) and account info (e.g. email and name)
     */
    public Page<AdminUserResponse> getAdminUsers(AdminUserRequest request, Pageable pageable) {
        Page<UserAccess> userAccesses = userAccessService.getUserAccessPageByClientSupplierId(request.getClientSupplierId(), pageable);
        return userAccesses.map(this::convertToAdminUserResponse);
    }

    /**
     * Convert UserAccess object to AdminUserResponse
     * Fetches UserAccount attributes along with existing UserAccess attributes
     */
    private AdminUserResponse convertToAdminUserResponse(UserAccess access) {
        AdminUserResponse response = new AdminUserResponse();
        UserAccount user = access.getUserAccount();

        response.setUserEmail(user.getUserEmail());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setUserRole(access.getUserRole());
        response.setDateAccountCreated(user.getDateCreated());
        response.setDateAccessCreated(access.getDateCreated());
        response.setDateAccessUpdated(access.getDateUpdated());
        response.setUserAccessId(access.getId());
        response.setClientSupplierId(access.getClientSupplier().getId());
        return response;
    }
}
