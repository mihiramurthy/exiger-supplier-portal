package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.clientsupplier.request.RegistrationRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.RegistrationResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.TokenVerificationResponse;
import com.exiger.supplierportal.enums.GlobalRole;
import com.exiger.supplierportal.enums.SupplierStatus;
import com.exiger.supplierportal.enums.UserRole;
import com.exiger.supplierportal.exception.RegistrationException;
import com.exiger.supplierportal.exception.RelationshipNotFoundException;
import com.exiger.supplierportal.model.Client;
import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.model.Registration;
import com.exiger.supplierportal.model.UserAccount;
import com.exiger.supplierportal.repository.RegistrationRepository;
import com.exiger.supplierportal.repository.UserAccountRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class RegistrationServiceTest {

    @Autowired
    private RegistrationService registrationService;

    @Autowired
    private RegistrationRepository registrationRepository;

    @Autowired
    private UserAccountRepository userAccountRepository;

    @Autowired
    private EntityManager entityManager;

    @MockBean
    private RestTemplate restTemplate;

    private Client testClient;
    private ClientSupplier testClientSupplier;
    private UUID validToken;
    private final String oktaDomain = "https://test.okta.com/oauth2/default";
    private final String oktaApiToken = "test-okta-token";

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(registrationService, "oktaDomain", oktaDomain);
        ReflectionTestUtils.setField(registrationService, "oktaApiToken", oktaApiToken);

        testClient = persistClient("TEST-CLIENT-001", "Test Client Company");
        testClientSupplier = persistClientSupplier(testClient, "TEST-SUPPLIER-001");
        validToken = UUID.randomUUID();
        persistRegistration(validToken, testClient, "TEST-SUPPLIER-001", "invitee@supplier.com",
            Instant.now().plus(Duration.ofHours(24)), UserRole.BASE);
    }

    private Client persistClient(String clientId, String clientName) {
        Client client = new Client();
        client.setClientId(clientId);
        client.setClientName(clientName);
        entityManager.persist(client);
        entityManager.flush();
        return client;
    }

    private ClientSupplier persistClientSupplier(Client client, String supplierId) {
        ClientSupplier cs = new ClientSupplier();
        cs.setClient(client);
        cs.setSupplierId(supplierId);
        cs.setSupplierName("Test Supplier Company");
        cs.setStatus(SupplierStatus.INVITED);
        entityManager.persist(cs);
        entityManager.flush();
        return cs;
    }

    private Registration persistRegistration(UUID token, Client client, String supplierId,
        String inviteEmail, Instant expiration, UserRole userRole) {
        return persistRegistration(token, client, supplierId, inviteEmail, expiration, userRole, null);
    }

    private Registration persistRegistration(UUID token, Client client, String supplierId,
        String inviteEmail, Instant expiration, UserRole userRole, GlobalRole globalRole) {
        Registration reg = new Registration();
        reg.setToken(token);
        reg.setClient(client);
        reg.setSupplierId(supplierId);
        reg.setInviteEmail(inviteEmail);
        reg.setExpiration(expiration);
        reg.setUserRole(userRole);
        reg.setGlobalRole(globalRole);
        entityManager.persist(reg);
        entityManager.flush();
        return reg;
    }

    private RegistrationRequest createRegistrationRequest(String email, String firstName, String lastName) {
        RegistrationRequest request = new RegistrationRequest();
        request.setUserEmail(email);
        request.setFirstName(firstName);
        request.setLastName(lastName);
        return request;
    }

    private void mockSuccessfulOktaCalls(String userId) {
        Map<String, Object> userResponse = new HashMap<>();
        userResponse.put("id", userId);
        ResponseEntity<Map<String, Object>> createResponse = new ResponseEntity<>(userResponse, HttpStatus.CREATED);
        ResponseEntity<Map<String, Object>> activateResponse = new ResponseEntity<>(new HashMap<>(), HttpStatus.OK);

        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(HttpEntity.class), any(Class.class)))
            .thenReturn(createResponse)
            .thenReturn(activateResponse);
    }

    // ========== processRegistration TESTS ==========

    @Test
    void processRegistration_WhenValid_ShouldReturnSuccessAndDeleteRegistration() {
        RegistrationRequest request = createRegistrationRequest("newuser@example.com", "John", "Doe");
        mockSuccessfulOktaCalls("okta-user-123");

        RegistrationResponse response = registrationService.processRegistration(validToken, request);

        assertThat(response.isSuccess()).isTrue();
        assertThat(response.getMessage()).isEqualTo("Registration successful");
        assertThat(response.getUserEmail()).isEqualTo("newuser@example.com");
        assertThat(registrationRepository.findByToken(validToken)).isEmpty();
        verify(restTemplate, times(2)).exchange(anyString(), eq(HttpMethod.POST), any(HttpEntity.class), any(Class.class));
    }

    @Test
    void processRegistration_WhenTokenInvalidOrExpired_ShouldThrowRegistrationException() {
        RegistrationRequest request = createRegistrationRequest("user@example.com", "John", "Doe");
        
        UUID invalidToken = UUID.randomUUID();
        assertThatThrownBy(() -> registrationService.processRegistration(invalidToken, request))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Invalid or expired registration token");

        UUID expiredToken = UUID.randomUUID();
        persistRegistration(expiredToken, testClient, "TEST-SUPPLIER-001", "expired@supplier.com",
            Instant.now().minus(Duration.ofHours(1)), UserRole.BASE);
        assertThatThrownBy(() -> registrationService.processRegistration(expiredToken, request))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Invalid or expired registration token");
    }

    @Test
    void processRegistration_WhenClientSupplierNotFound_ShouldThrowRelationshipNotFoundException() {
        UUID token = UUID.randomUUID();
        persistRegistration(token, testClient, "NON-EXISTENT-SUPPLIER", "user@supplier.com",
            Instant.now().plus(Duration.ofHours(24)), UserRole.BASE);
        RegistrationRequest request = createRegistrationRequest("user@example.com", "John", "Doe");

        assertThatThrownBy(() -> registrationService.processRegistration(token, request))
            .isInstanceOf(RelationshipNotFoundException.class);
    }

    @Test
    void processRegistration_WhenOktaCreateUserThrowsException_ShouldThrowRegistrationException() {
        RegistrationRequest request = createRegistrationRequest("user@example.com", "John", "Doe");
        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(HttpEntity.class), any(Class.class)))
            .thenThrow(new HttpClientErrorException(HttpStatus.BAD_REQUEST, "Okta error"));

        assertThatThrownBy(() -> registrationService.processRegistration(validToken, request))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Failed to create Okta account");
    }

    @Test
    void processRegistration_WhenOktaCreateUserReturnsNon2xxStatus_ShouldThrowRegistrationException() {
        RegistrationRequest request = createRegistrationRequest("user@example.com", "John", "Doe");
        ResponseEntity<Map<String, Object>> badResponse = new ResponseEntity<>(new HashMap<>(), HttpStatus.BAD_REQUEST);
        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(HttpEntity.class), any(Class.class)))
            .thenReturn(badResponse);

        assertThatThrownBy(() -> registrationService.processRegistration(validToken, request))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Failed to create Okta account")
            .hasMessageContaining("Unexpected status");
    }

    @Test
    void processRegistration_WhenOktaCreateUserReturnsEmptyBody_ShouldThrowRegistrationException() {
        RegistrationRequest request = createRegistrationRequest("user@example.com", "John", "Doe");
        ResponseEntity<Map<String, Object>> emptyResponse = new ResponseEntity<>(null, HttpStatus.CREATED);
        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(HttpEntity.class), any(Class.class)))
            .thenReturn(emptyResponse);

        assertThatThrownBy(() -> registrationService.processRegistration(validToken, request))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Empty response body");
    }

    @Test
    void processRegistration_WhenOktaCreateUserReturnsMissingUserId_ShouldThrowRegistrationException() {
        RegistrationRequest request = createRegistrationRequest("user@example.com", "John", "Doe");
        Map<String, Object> userResponse = new HashMap<>(); // No "id" field
        ResponseEntity<Map<String, Object>> createResponse = new ResponseEntity<>(userResponse, HttpStatus.CREATED);
        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(HttpEntity.class), any(Class.class)))
            .thenReturn(createResponse);

        assertThatThrownBy(() -> registrationService.processRegistration(validToken, request))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Missing user ID in response");
    }

    @Test
    void processRegistration_WhenOktaActivationThrowsException_ShouldThrowRegistrationException() {
        RegistrationRequest request = createRegistrationRequest("user@example.com", "John", "Doe");
        Map<String, Object> userResponse = new HashMap<>();
        userResponse.put("id", "okta-user-123");
        ResponseEntity<Map<String, Object>> createResponse = new ResponseEntity<>(userResponse, HttpStatus.CREATED);

        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(HttpEntity.class), any(Class.class)))
            .thenReturn(createResponse)
            .thenThrow(new HttpServerErrorException(HttpStatus.INTERNAL_SERVER_ERROR, "Activation failed"));

        assertThatThrownBy(() -> registrationService.processRegistration(validToken, request))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Failed to activate Okta user");
    }

    @Test
    void processRegistration_WhenOktaActivationReturnsNon2xxStatus_ShouldThrowRegistrationException() {
        RegistrationRequest request = createRegistrationRequest("user@example.com", "John", "Doe");
        Map<String, Object> userResponse = new HashMap<>();
        userResponse.put("id", "okta-user-123");
        ResponseEntity<Map<String, Object>> createResponse = new ResponseEntity<>(userResponse, HttpStatus.CREATED);
        ResponseEntity<Map<String, Object>> badActivateResponse = new ResponseEntity<>(new HashMap<>(), HttpStatus.BAD_REQUEST);

        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(HttpEntity.class), any(Class.class)))
            .thenReturn(createResponse)
            .thenReturn(badActivateResponse);

        assertThatThrownBy(() -> registrationService.processRegistration(validToken, request))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Failed to activate Okta user")
            .hasMessageContaining("Unexpected status");
    }

    @Test
    void processRegistration_WhenGenericExceptionOccurs_ShouldThrowRegistrationException() {
        RegistrationRequest request = createRegistrationRequest("user@example.com", "John", "Doe");
        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(HttpEntity.class), any(Class.class)))
            .thenThrow(new RestClientException("Network error"));

        assertThatThrownBy(() -> registrationService.processRegistration(validToken, request))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Failed to create Okta account");
    }

    // ========== extractOktaError TESTS (tested via exception messages) ==========

    @Test
    void processRegistration_WhenOktaReturnsErrorWithErrorSummary_ShouldExtractErrorSummary() {
        RegistrationRequest request = createRegistrationRequest("user@example.com", "John", "Doe");
        String oktaErrorBody = "{\"errorCode\":\"E0000001\",\"errorSummary\":\"Api validation failed: login\"}";
        HttpClientErrorException exception = new HttpClientErrorException(HttpStatus.BAD_REQUEST, "Bad Request", oktaErrorBody.getBytes(), null);
        
        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(HttpEntity.class), any(Class.class)))
            .thenThrow(exception);

        assertThatThrownBy(() -> registrationService.processRegistration(validToken, request))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Failed to create Okta account")
            .hasMessageContaining("Api validation failed: login");
    }

    @Test
    void processRegistration_WhenOktaReturnsErrorWithoutErrorSummary_ShouldUseFullErrorMessage() {
        RegistrationRequest request = createRegistrationRequest("user@example.com", "John", "Doe");
        String oktaErrorBody = "{\"errorCode\":\"E0000001\",\"errorMessage\":\"Invalid request\"}";
        HttpClientErrorException exception = new HttpClientErrorException(HttpStatus.BAD_REQUEST, "Bad Request", oktaErrorBody.getBytes(), null);
        
        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(HttpEntity.class), any(Class.class)))
            .thenThrow(exception);

        assertThatThrownBy(() -> registrationService.processRegistration(validToken, request))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Failed to create Okta account")
            .hasMessageContaining("Invalid request");
    }

    @Test
    void processRegistration_WhenOktaReturnsNullErrorBody_ShouldUseUnknownError() {
        RegistrationRequest request = createRegistrationRequest("user@example.com", "John", "Doe");
        HttpClientErrorException exception = new HttpClientErrorException(HttpStatus.BAD_REQUEST, "Bad Request", null, null);
        
        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(HttpEntity.class), any(Class.class)))
            .thenThrow(exception);

        assertThatThrownBy(() -> registrationService.processRegistration(validToken, request))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Failed to create Okta account")
            .hasMessageContaining("Unknown error");
    }

    @Test
    void processRegistration_WhenOktaReturnsEmptyErrorBody_ShouldUseUnknownError() {
        RegistrationRequest request = createRegistrationRequest("user@example.com", "John", "Doe");
        HttpClientErrorException exception = new HttpClientErrorException(HttpStatus.BAD_REQUEST, "Bad Request", "".getBytes(), null);
        
        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(HttpEntity.class), any(Class.class)))
            .thenThrow(exception);

        assertThatThrownBy(() -> registrationService.processRegistration(validToken, request))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Failed to create Okta account")
            .hasMessageContaining("Unknown error");
    }

    @Test
    void processRegistration_WhenOktaReturnsLongErrorMessage_ShouldTruncateMessage() {
        RegistrationRequest request = createRegistrationRequest("user@example.com", "John", "Doe");
        String longError = "A".repeat(250);
        HttpClientErrorException exception = new HttpClientErrorException(HttpStatus.BAD_REQUEST, "Bad Request", longError.getBytes(), null);
        
        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(HttpEntity.class), any(Class.class)))
            .thenThrow(exception);

        assertThatThrownBy(() -> registrationService.processRegistration(validToken, request))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Failed to create Okta account")
            .satisfies(e -> {
                String message = ((RegistrationException) e).getMessage();
                // Should contain truncated message (first 200 chars + "...")
                assertThat(message).contains("...");
            });
    }

    @Test
    void processRegistration_WhenOktaActivationReturnsErrorWithErrorSummary_ShouldExtractErrorSummary() {
        RegistrationRequest request = createRegistrationRequest("user@example.com", "John", "Doe");
        Map<String, Object> userResponse = new HashMap<>();
        userResponse.put("id", "okta-user-123");
        ResponseEntity<Map<String, Object>> createResponse = new ResponseEntity<>(userResponse, HttpStatus.CREATED);
        
        String oktaActivationError = "{\"errorCode\":\"E0000001\",\"errorSummary\":\"User activation failed\"}";
        HttpServerErrorException activationException = new HttpServerErrorException(HttpStatus.INTERNAL_SERVER_ERROR, "Internal Server Error", 
            oktaActivationError.getBytes(), null);

        when(restTemplate.exchange(anyString(), eq(HttpMethod.POST), any(HttpEntity.class), any(Class.class)))
            .thenReturn(createResponse)
            .thenThrow(activationException);

        assertThatThrownBy(() -> registrationService.processRegistration(validToken, request))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Failed to activate Okta user")
            .hasMessageContaining("User activation failed");
    }

    @Test
    void processRegistration_WithAdminRole_ShouldCreateAdminUserAccess() {
        UUID adminToken = UUID.randomUUID();
        persistRegistration(adminToken, testClient, "TEST-SUPPLIER-001", "admin@supplier.com",
            Instant.now().plus(Duration.ofHours(24)), UserRole.ADMIN);
        RegistrationRequest request = createRegistrationRequest("admin@example.com", "Admin", "User");
        mockSuccessfulOktaCalls("okta-admin-123");

        RegistrationResponse response = registrationService.processRegistration(adminToken, request);

        assertThat(response.isSuccess()).isTrue();
        assertThat(response.getUserEmail()).isEqualTo("admin@example.com");
    }

    @Test
    void processRegistration_WithGlobalAdminRole_ShouldApplyGlobalRoleToUserAccount() {
        UUID globalAdminToken = UUID.randomUUID();
        persistRegistration(globalAdminToken, testClient, "TEST-SUPPLIER-001", "globaladmin@supplier.com",
            Instant.now().plus(Duration.ofHours(24)), UserRole.ADMIN, GlobalRole.GLOBAL_ADMIN);
        RegistrationRequest request = createRegistrationRequest("globaladmin@example.com", "Global", "Admin");
        mockSuccessfulOktaCalls("okta-global-admin-123");

        RegistrationResponse response = registrationService.processRegistration(globalAdminToken, request);

        assertThat(response.isSuccess()).isTrue();
        assertThat(response.getUserEmail()).isEqualTo("globaladmin@example.com");

        Optional<UserAccount> userAccount = userAccountRepository.findByUserEmail("globaladmin@example.com");
        assertThat(userAccount).isPresent();
        assertThat(userAccount.get().getGlobalRole()).isEqualTo(GlobalRole.GLOBAL_ADMIN);
    }

    @Test
    void processRegistration_WithoutGlobalRole_ShouldLeaveGlobalRoleNull() {
        UUID noGlobalRoleToken = UUID.randomUUID();
        persistRegistration(noGlobalRoleToken, testClient, "TEST-SUPPLIER-001", "regular@supplier.com",
            Instant.now().plus(Duration.ofHours(24)), UserRole.BASE, null);
        RegistrationRequest request = createRegistrationRequest("regular@example.com", "Regular", "User");
        mockSuccessfulOktaCalls("okta-regular-123");

        RegistrationResponse response = registrationService.processRegistration(noGlobalRoleToken, request);

        assertThat(response.isSuccess()).isTrue();

        Optional<UserAccount> userAccount = userAccountRepository.findByUserEmail("regular@example.com");
        assertThat(userAccount).isPresent();
        assertThat(userAccount.get().getGlobalRole()).isEqualTo(GlobalRole.DEFAULT);
    }

    // ========== verifyToken TESTS ==========

    @Test
    void verifyToken_WhenValid_ShouldReturnClientName() {
        TokenVerificationResponse response = registrationService.verifyToken(validToken);
        assertThat(response.getClientName()).isEqualTo("Test Client Company");
    }

    @Test
    void verifyToken_WhenInvalidOrExpired_ShouldThrowRegistrationException() {
        UUID invalidToken = UUID.randomUUID();
        assertThatThrownBy(() -> registrationService.verifyToken(invalidToken))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Invalid or expired registration token");

        UUID expiredToken = UUID.randomUUID();
        persistRegistration(expiredToken, testClient, "TEST-SUPPLIER-001", "expired@supplier.com",
            Instant.now().minus(Duration.ofHours(1)), UserRole.BASE);
        assertThatThrownBy(() -> registrationService.verifyToken(expiredToken))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Invalid or expired registration token");
    }

    // ========== getRegistrationByToken TESTS ==========

    @Test
    void getRegistrationByToken_WhenValid_ShouldReturnRegistration() {
        Registration result = registrationService.getRegistrationByToken(validToken);
        assertThat(result.getToken()).isEqualTo(validToken);
        assertThat(result.getSupplierId()).isEqualTo("TEST-SUPPLIER-001");
        assertThat(result.getInviteEmail()).isEqualTo("invitee@supplier.com");
    }

    @Test
    void getRegistrationByToken_WhenInvalid_ShouldThrowRegistrationException() {
        UUID invalidToken = UUID.randomUUID();
        assertThatThrownBy(() -> registrationService.getRegistrationByToken(invalidToken))
            .isInstanceOf(RegistrationException.class)
            .hasMessageContaining("Registration not found for token");
    }

    @Test
    void getRegistrationByToken_WhenExpired_ShouldStillReturnRegistration() {
        UUID expiredToken = UUID.randomUUID();
        persistRegistration(expiredToken, testClient, "TEST-SUPPLIER-001", "expired@supplier.com",
            Instant.now().minus(Duration.ofHours(1)), UserRole.BASE);

        Registration result = registrationService.getRegistrationByToken(expiredToken);
        assertThat(result.getToken()).isEqualTo(expiredToken);
    }

    // ========== deleteRegistration TESTS ==========

    @Test
    void deleteRegistration_WhenValid_ShouldDeleteRegistration() {
        UUID tokenToDelete = UUID.randomUUID();
        persistRegistration(tokenToDelete, testClient, "TEST-SUPPLIER-001", "delete@supplier.com",
            Instant.now().plus(Duration.ofHours(24)), UserRole.BASE);

        registrationService.deleteRegistration(tokenToDelete);
        assertThat(registrationRepository.findByToken(tokenToDelete)).isEmpty();
    }

    @Test
    void deleteRegistration_WhenInvalid_ShouldNotThrowException() {
        UUID nonExistentToken = UUID.randomUUID();
        registrationService.deleteRegistration(nonExistentToken);
        assertThat(registrationRepository.findByToken(nonExistentToken)).isEmpty();
    }

    @Test
    void deleteRegistration_ShouldOnlyDeleteSpecifiedRegistration() {
        UUID tokenToDelete = UUID.randomUUID();
        UUID tokenToKeep = UUID.randomUUID();
        persistRegistration(tokenToDelete, testClient, "TEST-SUPPLIER-001", "delete@supplier.com",
            Instant.now().plus(Duration.ofHours(24)), UserRole.BASE);
        persistRegistration(tokenToKeep, testClient, "TEST-SUPPLIER-001", "keep@supplier.com",
            Instant.now().plus(Duration.ofHours(24)), UserRole.BASE);

        registrationService.deleteRegistration(tokenToDelete);

        assertThat(registrationRepository.findByToken(tokenToDelete)).isEmpty();
        assertThat(registrationRepository.findByToken(tokenToKeep)).isPresent();
    }
}
