package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.clientsupplier.request.AdminUserRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.AdminUserResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.InviteResponse;
import com.exiger.supplierportal.model.UserAccess;
import com.exiger.supplierportal.model.UserAccount;
import com.exiger.supplierportal.enums.UserRole;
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
     * Retrieves a paginated list of AdminUserResponse objects for a given client-supplier relationship,
     * applying optional filters for firstName, lastName, email, and userRole.
     * Converts UserAccess entities to AdminUserResponse DTOs.
     *
     * @param request AdminUserRequest containing clientSupplierId and optional filter fields
     * @param pageable pagination and sorting information
     * @return a Page of AdminUserResponse objects matching the provided filters
     * @throws IllegalArgumentException if clientSupplierId is null or invalid
     */
    public Page<AdminUserResponse> getAdminUsers(AdminUserRequest request, Pageable pageable) {
        // Normalize inputs for case-insensitive partial match
        String firstName = request.getFirstName() == null ? null : request.getFirstName().toLowerCase();
        String lastName  = request.getLastName()  == null ? null : request.getLastName().toLowerCase();
        String email     = request.getEmail()     == null ? null : request.getEmail().toLowerCase();
        UserRole userRole = request.getUserRole();

        // Fetch filtered UserAccess page
        Page<UserAccess> userAccesses = userAccessService.getFilteredUserAccess(
                request.getClientSupplierId(),
                firstName,
                lastName,
                email,
                userRole,
                pageable
        );

        // Map to AdminUserResponse DTO
        return userAccesses.map(this::convertToAdminUserResponse);
    }

    /**
     * Converts a UserAccess entity into an AdminUserResponse DTO.
     * 
     * This method extracts relevant fields from both the UserAccess and the associated
     * UserAccount entities, including personal details, role, creation and update dates,
     * and IDs for tracking purposes. It is used to transform data for API responses
     * without exposing the full entity structure.
     *
     * @param access the UserAccess entity to convert
     * @return an AdminUserResponse DTO containing the mapped fields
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
