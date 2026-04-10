package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.clientsupplier.request.RegistrationRequest;
import com.exiger.supplierportal.dto.clientsupplier.request.UserAccessRequest;
import com.exiger.supplierportal.dto.clientsupplier.request.UserAccountRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.RegistrationResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.TokenVerificationResponse;
import com.exiger.supplierportal.enums.GlobalRole;
import com.exiger.supplierportal.enums.UserRole;
import com.exiger.supplierportal.exception.RegistrationException;
import com.exiger.supplierportal.exception.RelationshipNotFoundException;
import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.model.Registration;
import com.exiger.supplierportal.repository.ClientSupplierRepository;
import com.exiger.supplierportal.repository.RegistrationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;

import java.time.Instant;
import java.util.Map;
import java.util.HashMap;
import java.util.Optional;
import java.util.UUID;

/**
 * Service class for managing supplier registrations
 * Business logic for adding registrations and transferring from registration to full account and relationship
 */
@Service
@Transactional
public class RegistrationService {

    @Autowired
    private RegistrationRepository registrationRepository;

    @Autowired
    private ClientSupplierRepository clientSupplierRepository;

    @Autowired
    private UserAccountService userAccountService;

    @Autowired
    private UserAccessService userAccessService;

    @Autowired
    private RestTemplate restTemplate;

    @Value("${spring.security.oauth2.client.provider.okta.issuer-uri}")
    private String oktaDomain;

    @Value("${okta.api.token}")
    private String oktaApiToken;

    /**
     * Process a supplier registration using a one-time token.
     * Steps:
     * 1) Validate token and load the pending Registration
     * 2) Create UserAccount from user-provided email and first/last name
     * 3) Resolve ClientSupplier (clientId + supplierId) and create UserAccess linking the user
     * 4) Create Okta user and send activation email
     * 5) Delete the Registration row to prevent reuse
     *
     * @param token one-time registration token
     * @param request user email and first/last name captured from the form
     * @return response containing success, message and user email
     * @throws RegistrationException if token is invalid/expired or any step fails
     */
    public RegistrationResponse processRegistration(UUID token, RegistrationRequest request) {
        // 1) Validate token and load registration
        Optional<Registration> registrationOpt = registrationRepository.findByTokenAndExpirationAfter(token, Instant.now());
        if (registrationOpt.isEmpty()) {
            throw new RegistrationException("Invalid or expired registration token");
        }
        Registration registration = registrationOpt.get();

        String userEmail = request.getUserEmail();
        String clientId = registration.getClient().getClientId();
        String supplierId = registration.getSupplierId();
        UserRole userRole = registration.getUserRole();

        // 2) Create UserAccount
        UserAccountRequest userReq = new UserAccountRequest();
        userReq.setUserEmail(userEmail);
        userReq.setFirstName(request.getFirstName());
        userReq.setLastName(request.getLastName());
        userReq.setGlobalRole(GlobalRole.normalize(registration.getGlobalRole()));
        userAccountService.createUser(userReq);

        // 3) Resolve ClientSupplier and create UserAccess
        ClientSupplier clientSupplier = clientSupplierRepository
            .findByClient_ClientIdAndSupplierId(clientId, supplierId)
            .orElseThrow(() -> new RelationshipNotFoundException(clientId, supplierId));

        UserAccessRequest accessReq = new UserAccessRequest();
        accessReq.setClientSupplierId(clientSupplier.getId());
        accessReq.setUserEmail(userEmail);
        accessReq.setUserRole(userRole);
        userAccessService.createUserAccess(accessReq);

        // 4) Create Okta account (triggers activation email)
        createOktaAccount(userEmail, request.getFirstName(), request.getLastName());

        // 5) Cleanup registration row
        registrationRepository.deleteByToken(token);

        RegistrationResponse response = new RegistrationResponse();
        response.setSuccess(true);
        response.setMessage("Registration successful");
        response.setUserEmail(userEmail);
        return response;
    }


    /**
     * Create an Okta user for the given email and name, then trigger activation email.
     *
     * @param email user email to provision in Okta
     * @param firstName first name for the Okta profile
     * @param lastName last name for the Okta profile
     * @throws RegistrationException if Okta account creation or activation fails
     */
    private void createOktaAccount(String email, String firstName, String lastName) {
        try {
            // Extract Okta domain from issuer URI (remove /oauth2/default)
            String oktaOrgUrl = oktaDomain.replace("/oauth2/default", "");
            
            // Prepare Okta user creation request
            Map<String, Object> userProfile = new HashMap<>();
            userProfile.put("email", email);
            userProfile.put("login", email);
            userProfile.put("firstName", firstName);
            userProfile.put("lastName", lastName);
            
            Map<String, Object> oktaUser = new HashMap<>();
            oktaUser.put("profile", userProfile);
            
            // No credentials needed - user will set password via activation email
            
            // Prepare HTTP headers
            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "SSWS " + oktaApiToken);
            headers.set("Content-Type", "application/json");
            headers.set("Accept", "application/json");
            
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(oktaUser, headers);
            
            // Make API call to Okta to create user
            String oktaApiUrl = oktaOrgUrl + "/api/v1/users?activate=false";
            
            ResponseEntity<java.util.Map<String, Object>> response;
            try {
                response = restTemplate.exchange(
                    oktaApiUrl,
                    HttpMethod.POST,
                    request,
                    (Class<java.util.Map<String, Object>>)(Class<?>)java.util.Map.class
                );
            } catch (HttpClientErrorException | HttpServerErrorException e) {
                String errorDetails = extractOktaError(e.getResponseBodyAsString());
                throw new RegistrationException(
                    String.format("Failed to create Okta account: %d %s - %s",
                        e.getStatusCode().value(), e.getStatusText(), errorDetails), e);
            }

            if (!response.getStatusCode().is2xxSuccessful()) {
                throw new RegistrationException(
                    String.format("Failed to create Okta account: Unexpected status %s",
                        response.getStatusCode()));
            }
            
            java.util.Map<String, Object> responseBody = response.getBody();
            if (responseBody == null) {
                throw new RegistrationException("Failed to create Okta account: Empty response body");
            }

            String oktaUserId = (String) responseBody.get("id");
            if (oktaUserId == null) {
                throw new RegistrationException("Failed to create Okta account: Missing user ID in response");
            }

            // Trigger activation email after user creation
            String activateUrl = oktaOrgUrl + "/api/v1/users/" + oktaUserId + "/lifecycle/activate?sendEmail=true";
            HttpEntity<Void> activateRequest = new HttpEntity<>(headers);

            try {
                ResponseEntity<java.util.Map<String, Object>> activateResponse = restTemplate.exchange(
                    activateUrl,
                    HttpMethod.POST,
                    activateRequest,
                    (Class<java.util.Map<String, Object>>)(Class<?>)java.util.Map.class
                );

                if (!activateResponse.getStatusCode().is2xxSuccessful()) {
                    throw new RegistrationException(
                        String.format("Failed to activate Okta user: Unexpected status %s",
                            activateResponse.getStatusCode()));
                }
            } catch (HttpClientErrorException | HttpServerErrorException e) {
                String errorDetails = extractOktaError(e.getResponseBodyAsString());
                throw new RegistrationException(
                    String.format("Failed to activate Okta user: %d %s - %s",
                        e.getStatusCode().value(), e.getStatusText(), errorDetails), e);
            }
            
        } catch (RegistrationException e) {
            throw e; // Re-throw RegistrationException as-is
        } catch (Exception e) {
            throw new RegistrationException("Failed to create Okta account: " + e.getMessage(), e);
        }
    }

    /**
     * Retrieve a registration record by its unique token.
     *
     * @param token The registration token
     * @return The Registration entity if found
     * @throws RegistrationException if token is invalid or not found
     */
    public Registration getRegistrationByToken(UUID token) {
        return registrationRepository.findByToken(token)
                .orElseThrow(() -> new RegistrationException("Registration not found for token: " + token));
    }

    /**
     * Verify a registration token and return the associated client name.
     * Validates that the token exists and is not expired.
     *
     * @param token The registration token to verify
     * @return TokenVerificationResponse containing the client name
     * @throws RegistrationException if token is invalid or expired
     */
    public TokenVerificationResponse verifyToken(UUID token) {
        // Validate token and check expiration
        Optional<Registration> registrationOpt = registrationRepository.findByTokenAndExpirationAfter(token, Instant.now());
        if (registrationOpt.isEmpty()) {
            throw new RegistrationException("Invalid or expired registration token");
        }
        
        Registration registration = registrationOpt.get();
        String clientName = registration.getClient().getClientName();
        
        TokenVerificationResponse response = new TokenVerificationResponse();
        response.setClientName(clientName);
        return response;
    }

    public void deleteRegistration(UUID token) {
        registrationRepository.deleteByToken(token);
    }

    /**
     * Extract error message from Okta API error response.
     *
     * @param errorResponseBody JSON error response from Okta
     * @return formatted error message
     */
    private String extractOktaError(String errorResponseBody) {
        if (errorResponseBody == null || errorResponseBody.isEmpty()) {
            return "Unknown error";
        }

        try {
            // Try to extract errorSummary from Okta error response
            if (errorResponseBody.contains("\"errorSummary\"")) {
                int summaryStart = errorResponseBody.indexOf("\"errorSummary\"") + 15;
                int summaryEnd = errorResponseBody.indexOf("\"", summaryStart);
                if (summaryEnd > summaryStart) {
                    return errorResponseBody.substring(summaryStart, summaryEnd);
                }
            }
            // Fallback to full error message (truncated if too long)
            return errorResponseBody.length() > 200
                ? errorResponseBody.substring(0, 200) + "..."
                : errorResponseBody;
        } catch (Exception e) {
            return errorResponseBody;
        }
    }
}
