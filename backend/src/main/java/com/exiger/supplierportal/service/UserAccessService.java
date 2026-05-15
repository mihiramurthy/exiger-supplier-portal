package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.clientsupplier.request.UpdateUserRoleRequest;
import com.exiger.supplierportal.dto.clientsupplier.request.UserAccessRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.UserAccessResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.UserPermissionResponse;
import com.exiger.supplierportal.enums.UserRole;
import com.exiger.supplierportal.exception.RelationshipNotFoundException;
import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.model.UserAccess;
import com.exiger.supplierportal.model.UserAccount;
import com.exiger.supplierportal.repository.ClientSupplierRepository;
import com.exiger.supplierportal.repository.UserAccessRepository;
import com.exiger.supplierportal.repository.UserAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;

/**
 * Service for managing UserAccess entities.
 * Provides business logic for user access to relationships
 */
@Service
@Transactional
@RequiredArgsConstructor
public class UserAccessService {

    private final UserAccessRepository userAccessRepository;
    private final ClientSupplierRepository clientSupplierRepository;
    private final UserAccountRepository userAccountRepository;

    @Autowired
    private RestTemplate restTemplate;

    @Value("${spring.security.oauth2.client.provider.okta.issuer-uri}")
    private String oktaDomain;

    @Value("${okta.api.token}")
    private String oktaApiToken;

    /**
     * Grant user access to a client-supplier relationship
     * @param request UserAccessRequest object
     * @return UserAccessResponse object
     */
    public UserAccessResponse createUserAccess(UserAccessRequest request) {
        // Check if access already exists
        if (userAccessRepository.existsByUserAccount_UserEmailAndClientSupplier_Id(
            request.getUserEmail(), request.getClientSupplierId()
        )) {
            throw new IllegalArgumentException(
                "User access already exists between client-supplier relationship" + request.getClientSupplierId() + "and user" + request.getUserEmail()
            );
        }

        // Fetch the ClientSupplier entity
        ClientSupplier relationship = clientSupplierRepository.findById(request.getClientSupplierId())
            .orElseThrow(() -> new RelationshipNotFoundException(request.getClientSupplierId()));

        // Fetch UserAccount entity
        UserAccount user = userAccountRepository.findByUserEmail(request.getUserEmail())
            .orElseThrow(() -> new IllegalArgumentException(
                "User account does not exist for given email" + request.getUserEmail()
        ));

        // Create new access using ORM
        UserAccess access = new UserAccess();
        access.setClientSupplier(relationship);
        access.setUserAccount(user);
        access.setUserRole(request.getUserRole());

        UserAccess savedAccess = userAccessRepository.save(access);
        return convertToResponse(savedAccess);
    }

    /**
     * Revoke a user's access to a client-supplier relationship
     * @param request UserAccessRequest object
     * @return UserAccessResponse object with the deleted access information
     */
    public UserAccessResponse deleteUserAccess(UserAccessRequest request) {
        // Fetch the ClientSupplier entity
        ClientSupplier relationship = clientSupplierRepository.findById(request.getClientSupplierId())
            .orElseThrow(() -> new RelationshipNotFoundException(request.getClientSupplierId()));

        // Fetch UserAccount entity
        UserAccount user = userAccountRepository.findByUserEmail(request.getUserEmail())
            .orElseThrow(() -> new IllegalArgumentException(
                "User account does not exist for given email" + request.getUserEmail()
            ));

        // Delete user access using ORM
        UserAccess access = userAccessRepository.findByUserAccount_UserEmailAndClientSupplier_Id(user.getUserEmail(), relationship.getId())
            .orElseThrow(() -> new IllegalArgumentException(
                "User access does not exist between client-supplier relationship " + relationship.getId()
                    + " and user " + user.getUserEmail()
            ));

        userAccessRepository.delete(access);
        return convertToResponse(access);
    }

    /**
     * Get UserAccess entities that userEmail has access to
     * @param userEmail email of user
     * @return List of UserAccessResponse
     */
    public List<UserAccessResponse> getUserAccessListByUser(String userEmail) {
        List<UserAccess> accessList = userAccessRepository.findAllByUserAccount_UserEmail(userEmail);
        return accessList.stream().map(this::convertToResponse).collect(Collectors.toList());
    }

    /**
     * Get UserAccess entities that clientSupplierId belongs to
     * @param clientSupplierId ID of ClientSupplier entity
     * @return List of UserAccessResponse
     * @throws RelationshipNotFoundException if the relationship is not found
     */
    public List<UserAccessResponse> getUserAccessListByClientSupplierId(Long clientSupplierId) {
        if (!clientSupplierRepository.existsById(clientSupplierId)) {
            throw new RelationshipNotFoundException(clientSupplierId);
        }
        List<UserAccess> accessList = userAccessRepository.findAllByClientSupplier_Id(clientSupplierId);
        return accessList.stream().map(this::convertToResponse).collect(Collectors.toList());
    }

    /**
     * Get UserAccess entities that clientSupplierId belongs to
     * @param clientSupplierId ID of ClientSupplier entity
     * @param pageable Pagination object
     * @return Page object of UserAccess rows that have access to ClientSupplier relationship
     * @throws RelationshipNotFoundException if the relationship is not found
     */
    public Page<UserAccess> getUserAccessPageByClientSupplierId(Long clientSupplierId, Pageable pageable) {
        if (!clientSupplierRepository.existsById(clientSupplierId)) {
            throw new RelationshipNotFoundException(clientSupplierId);
        }
        return userAccessRepository.findAllByClientSupplier_Id(clientSupplierId, pageable);
    }

    /**
     * Get all permissions for a user, optionally filtered by client-supplier relationship.
     * Returns detailed permission information including client-supplier relationship details.
     * 
     * Query parameter behavior:
     * - If both clientId and supplierId are provided: returns permission for that specific relationship
     * - If neither is provided: returns all permissions for the user
     * - If only one is provided: should not happen (controller validates this)
     *
     * @param userEmail email of the user
     * @param clientId client ID to filter by (must be provided with supplierId, or null for all)
     * @param supplierId supplier ID to filter by (must be provided with clientId, or null for all)
     * @return List of UserPermissionResponse with detailed relationship information
     * @throws RelationshipNotFoundException if clientId and supplierId are provided but relationship doesn't exist
     */
    public List<UserPermissionResponse> getUserPermissions(String userEmail, String clientId, String supplierId) {
        List<UserAccess> accessList;

        // If both clientId and supplierId are provided, filter by specific relationship
        if (clientId != null && supplierId != null) {
            ClientSupplier relationship = clientSupplierRepository
                .findByClient_ClientIdAndSupplierId(clientId, supplierId)
                .orElseThrow(() -> new RelationshipNotFoundException(clientId, supplierId));

            // Get access for this specific relationship and user
            // Due to unique constraint, there should be at most one result
            List<UserAccess> result = new ArrayList<>();
            userAccessRepository.findByUserAccount_UserEmailAndClientSupplier_Id(userEmail, relationship.getId())
                .ifPresent(result::add);
            accessList = result;
        } else {
            // Get all access for the user
            accessList = userAccessRepository.findAllByUserAccount_UserEmail(userEmail);
        }

        return accessList.stream()
            .map(this::convertToPermissionResponse)
            .collect(Collectors.toList());
    }

    /**
     * Convert UserAccess entity to UserAccessResponse DTO
     */
    private UserAccessResponse convertToResponse(UserAccess access) {
        UserAccessResponse response = new UserAccessResponse();
        response.setId(access.getId());
        response.setClientSupplierId(access.getClientSupplier().getId());
        response.setUserEmail(access.getUserAccount().getUserEmail());
        response.setUserRole(access.getUserRole());
        return response;
    }

    /**
     * Convert UserAccess entity to UserPermissionResponse DTO with relationship details
     */
    private UserPermissionResponse convertToPermissionResponse(UserAccess access) {
        ClientSupplier relationship = access.getClientSupplier();
        UserPermissionResponse response = new UserPermissionResponse();
        response.setId(access.getId());
        response.setClientSupplierId(relationship.getId());
        response.setClientId(relationship.getClient().getClientId());
        response.setClientName(relationship.getClient().getClientName());
        response.setSupplierId(relationship.getSupplierId());
        response.setSupplierName(relationship.getSupplierName());
        response.setSupplierStatus(relationship.getStatus());
        response.setUserEmail(access.getUserAccount().getUserEmail());
        response.setUserRole(access.getUserRole());
        response.setGlobalRole(access.getUserAccount().getGlobalRole());
        return response;
    }

    /**
     * Deactivate and delete user from Okta.
     * 
     * @param userEmail email of the user to delete from Okta
     */
    private void deleteFromOkta(String userEmail) {
        try {
            String oktaOrgUrl = oktaDomain.replace("/oauth2/default", "");
            
            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "SSWS " + oktaApiToken);
            headers.set("Accept", "application/json");
            
            HttpEntity<Void> request = new HttpEntity<>(headers);

            String deactivateUrl = oktaOrgUrl + "/api/v1/users/" + userEmail + "/lifecycle/deactivate";
            restTemplate.exchange(deactivateUrl, HttpMethod.POST, request, String.class);

            String deleteUrl = oktaOrgUrl + "/api/v1/users/" + userEmail;
            restTemplate.exchange(deleteUrl, HttpMethod.DELETE, request, String.class);
            
        } catch (Exception e) {
            throw new RuntimeException("Failed to delete user from Okta: " + e.getMessage(), e);
        }
    }

    /**
     * Deactivate user access for a specific client-supplier relationship.
     * If this is the user's last access, also delete their account.
     * 
     * @param userEmail email of the user
     * @param clientSupplierId ID of the client-supplier relationship
     * @return UserAccessResponse with the deleted access information
     */
    public UserAccessResponse deactivateUserAccess(String userEmail, Long clientSupplierId) {
        UserAccess access = userAccessRepository
            .findByUserAccount_UserEmailAndClientSupplier_Id(userEmail, clientSupplierId)
            .orElseThrow(() -> new IllegalArgumentException(
                "User access does not exist between client-supplier relationship " + clientSupplierId
                    + " and user " + userEmail
            ));
            
        long accessCount = userAccessRepository.countByUserAccount_UserEmail(userEmail);
        userAccessRepository.delete(access);

        if (accessCount == 1) {
            deleteFromOkta(userEmail);
            userAccountRepository.deleteById(userEmail);
        }

        return convertToResponse(access);
    }

    /*
     * Update the user role (permission) for a specific UserAccess record
     * @param id ID of UserAccess record
     * @param newRole new role value (e.g., ADMIN or REGULAR)
     * @return updated UserAccessResponse
     */
    public UserAccessResponse updateUserAccessRole(Long id, UserRole newRole) {
        UserAccess access = userAccessRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("UserAccess not found with id: " + id));

        access.setUserRole(newRole);
        UserAccess updated = userAccessRepository.save(access);

        return convertToResponse(updated);
    }

    /**
     * Update UserAccess and/or UserAccount attributes. Only provided fields will be updated.
     * The dateUpdated field is automatically updated via @UpdateTimestamp when the entity is saved.
     * 
     * @param id ID of UserAccess record to update
     * @param request UpdateUserRoleRequest with optional fields to update
     * @return updated UserAccessResponse
     * @throws IllegalArgumentException if UserAccess not found or invalid data provided
     * @throws RelationshipNotFoundException if clientSupplierId is provided but relationship doesn't exist
     */
    public UserAccessResponse updateUserAccessAndAccount(Long id, UpdateUserRoleRequest request) {
        // Find the UserAccess record
        UserAccess access = userAccessRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("UserAccess not found with id: " + id));

        // Update UserAccess fields if provided
        if (request.getClientSupplierId() != null) {
            ClientSupplier relationship = clientSupplierRepository.findById(request.getClientSupplierId())
                .orElseThrow(() -> new RelationshipNotFoundException(request.getClientSupplierId()));
            access.setClientSupplier(relationship);
        }

        if (request.getUserRole() != null) {
            access.setUserRole(request.getUserRole());
        }

        // Update UserAccount fields if provided
        UserAccount userAccount = access.getUserAccount();
        if (request.getFirstName() != null) {
            userAccount.setFirstName(request.getFirstName());
        }
        if (request.getLastName() != null) {
            userAccount.setLastName(request.getLastName());
        }

        // Save both entities - dateUpdated will be automatically updated via @UpdateTimestamp
        userAccountRepository.save(userAccount);
        UserAccess updated = userAccessRepository.save(access);

        return convertToResponse(updated);
    }

    /**
     * Retrieves a page of UserAccess entities filtered by optional parameters.
     * Delegates to UserAccessRepository.searchAdminUsers(...) for query execution.
     *
     * @param clientSupplierId required ID of the client-supplier relationship
     * @param firstName optional partial match for first name (case-insensitive)
     * @param lastName optional partial match for last name (case-insensitive)
     * @param email optional partial match for email (case-insensitive)
     * @param userRole optional exact match for UserRole (ADMIN, BASE, DEACTIVATED)
     * @param pageable pagination and sorting information
     * @return a Page of UserAccess entities matching the given filters
     */
    public Page<UserAccess> getFilteredUserAccess(
            Long clientSupplierId,
            String firstName,
            String lastName,
            String email,
            UserRole userRole,
            Pageable pageable
    ) {
        return userAccessRepository.searchAdminUsers(
                clientSupplierId,
                firstName,
                lastName,
                email,
                userRole,
                pageable
        );
    }
}
