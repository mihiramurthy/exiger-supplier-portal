package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.clientsupplier.request.AdminUserRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.AdminUserResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.InviteResponse;
import com.exiger.supplierportal.enums.UserRole;
import com.exiger.supplierportal.exception.RelationshipNotFoundException;
import com.exiger.supplierportal.model.Client;
import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.model.UserAccess;
import com.exiger.supplierportal.model.UserAccount;
import com.exiger.supplierportal.repository.ClientSupplierRepository;
import com.exiger.supplierportal.repository.UserAccessRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;
import java.time.Instant;
import java.util.Collections;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock
    private RestTemplate restTemplate;

    @InjectMocks
    private AdminService adminService;

    @Mock
    private UserAccessService userAccessService;

    @Mock
    private UserAccessRepository userAccessRepository;

    @Mock
    private ClientSupplierRepository clientSupplierRepository;

    private InviteResponse inviteResponse;
    private final String exigerApiUrl = "https://api.exiger.com/invite";
    private final String exigerApiToken = "test-api-token";

    private AdminUserRequest request;
    private UserAccess userAccess1;
    private UserAccess userAccess2;

    @BeforeEach
    void setUp() {
        inviteResponse = new InviteResponse();
        inviteResponse.setRegistrationUrl("https://portal.example.com/register?token=abc-123");
        inviteResponse.setExpiresAt(Instant.now().plus(Duration.ofHours(24)));

        // Inject configuration values
        ReflectionTestUtils.setField(adminService, "exigerApiUrl", exigerApiUrl);
        ReflectionTestUtils.setField(adminService, "exigerApiToken", exigerApiToken);

        // Setup for AdminUserResponse tests
        request = new AdminUserRequest();
        request.setClientSupplierId(1L);

        UserAccount user1 = new UserAccount();
        user1.setUserEmail("user1@example.com");
        user1.setFirstName("John");
        user1.setLastName("Doe");
        user1.setDateCreated(Instant.parse("2023-01-01T00:00:00Z"));

        UserAccount user2 = new UserAccount();
        user2.setUserEmail("user2@example.com");
        user2.setFirstName("Jane");
        user2.setLastName("Smith");
        user2.setDateCreated(Instant.parse("2023-02-01T00:00:00Z"));

        Client client1 = new Client();
        client1.setClientId("C1");
        client1.setClientName("Client 1 Name");

        ClientSupplier clientSupplier = new ClientSupplier();
        clientSupplier.setId(50L);
        clientSupplier.setClient(client1);

        userAccess1 = new UserAccess();
        userAccess1.setId(10L);
        userAccess1.setClientSupplier(clientSupplier);
        userAccess1.setUserAccount(user1);
        userAccess1.setUserRole(UserRole.ADMIN);
        userAccess1.setDateCreated(Instant.parse("2023-03-01T00:00:00Z"));
        userAccess1.setDateUpdated(Instant.parse("2023-03-10T00:00:00Z"));

        userAccess2 = new UserAccess();
        userAccess2.setId(20L);
        userAccess2.setClientSupplier(clientSupplier);
        userAccess2.setUserAccount(user2);
        userAccess2.setUserRole(UserRole.BASE);
        userAccess2.setDateCreated(Instant.parse("2023-04-01T00:00:00Z"));
        userAccess2.setDateUpdated(Instant.parse("2023-04-10T00:00:00Z"));
    }

    // ========== createAdminInvite TESTS ==========

    @Test
    void createAdminInvite_WithSuccessfulApiCall_ShouldReturnTrue() {
        // Given
        ResponseEntity<Boolean> response = new ResponseEntity<>(true, HttpStatus.OK);
        when(restTemplate.exchange(
                eq(exigerApiUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(boolean.class)
        )).thenReturn(response);

        // When
        boolean result = adminService.createAdminInvite(inviteResponse);

        // Then
        assertThat(result).isTrue();
        verify(restTemplate, times(1)).exchange(
                eq(exigerApiUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(boolean.class)
        );
    }

    @Test
    void createAdminInvite_WithApiUrlNotConfigured_ShouldReturnFalse() {
        // Given
        ReflectionTestUtils.setField(adminService, "exigerApiUrl", "");

        // When
        boolean result = adminService.createAdminInvite(inviteResponse);

        // Then
        assertThat(result).isFalse();
        verify(restTemplate, never()).exchange(anyString(), any(HttpMethod.class), any(HttpEntity.class), any(Class.class));
    }

    @Test
    void createAdminInvite_WithNullApiUrl_ShouldReturnFalse() {
        // Given
        ReflectionTestUtils.setField(adminService, "exigerApiUrl", null);

        // When
        boolean result = adminService.createAdminInvite(inviteResponse);

        // Then
        assertThat(result).isFalse();
        verify(restTemplate, never()).exchange(anyString(), any(HttpMethod.class), any(HttpEntity.class), any(Class.class));
    }

    @Test
    void createAdminInvite_WithNon2xxStatus_ShouldReturnFalse() {
        // Given
        ResponseEntity<Boolean> response = new ResponseEntity<>(false, HttpStatus.BAD_REQUEST);
        when(restTemplate.exchange(
                eq(exigerApiUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(boolean.class)
        )).thenReturn(response);

        // When
        boolean result = adminService.createAdminInvite(inviteResponse);

        // Then
        assertThat(result).isFalse();
    }

    @Test
    void createAdminInvite_WithHttpClientErrorException_ShouldReturnFalse() {
        // Given
        when(restTemplate.exchange(
                eq(exigerApiUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(boolean.class)
        )).thenThrow(new HttpClientErrorException(HttpStatus.BAD_REQUEST));

        // When
        boolean result = adminService.createAdminInvite(inviteResponse);

        // Then
        assertThat(result).isFalse();
    }

    @Test
    void createAdminInvite_WithHttpServerErrorException_ShouldReturnFalse() {
        // Given
        when(restTemplate.exchange(
                eq(exigerApiUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(boolean.class)
        )).thenThrow(new HttpServerErrorException(HttpStatus.INTERNAL_SERVER_ERROR));

        // When
        boolean result = adminService.createAdminInvite(inviteResponse);

        // Then
        assertThat(result).isFalse();
    }

    @Test
    void createAdminInvite_WithGenericException_ShouldReturnFalse() {
        // Given
        when(restTemplate.exchange(
                eq(exigerApiUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(boolean.class)
        )).thenThrow(new RestClientException("Network error"));

        // When
        boolean result = adminService.createAdminInvite(inviteResponse);

        // Then
        assertThat(result).isFalse();
    }

    @Test
    void createAdminInvite_WithApiTokenConfigured_ShouldIncludeAuthorizationHeader() {
        // Given
        ResponseEntity<Boolean> response = new ResponseEntity<>(true, HttpStatus.OK);
        when(restTemplate.exchange(
                eq(exigerApiUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(boolean.class)
        )).thenAnswer(invocation -> {
            HttpEntity<?> httpEntity = invocation.getArgument(2);
            HttpHeaders headers = httpEntity.getHeaders();
            assertThat(headers.get("Authorization")).containsExactly("Bearer " + exigerApiToken);
            return response;
        });

        // When
        boolean result = adminService.createAdminInvite(inviteResponse);

        // Then
        assertThat(result).isTrue();
    }

    @Test
    void createAdminInvite_WithoutApiToken_ShouldNotIncludeAuthorizationHeader() {
        // Given
        ReflectionTestUtils.setField(adminService, "exigerApiToken", "");
        ResponseEntity<Boolean> response = new ResponseEntity<>(true, HttpStatus.OK);
        when(restTemplate.exchange(
                eq(exigerApiUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(boolean.class)
        )).thenAnswer(invocation -> {
            HttpEntity<?> httpEntity = invocation.getArgument(2);
            HttpHeaders headers = httpEntity.getHeaders();
            assertThat(headers.get("Authorization")).isNull();
            return response;
        });

        // When
        boolean result = adminService.createAdminInvite(inviteResponse);

        // Then
        assertThat(result).isTrue();
    }

    @Test
    void createAdminInvite_ShouldSetCorrectRequestHeaders() {
        // Given
        ResponseEntity<Boolean> response = new ResponseEntity<>(true, HttpStatus.OK);
        when(restTemplate.exchange(
                eq(exigerApiUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(boolean.class)
        )).thenAnswer(invocation -> {
            HttpEntity<?> httpEntity = invocation.getArgument(2);
            HttpHeaders headers = httpEntity.getHeaders();
            assertThat(headers.get("Content-Type")).containsExactly("application/json");
            assertThat(headers.get("Accept")).containsExactly("application/json");
            return response;
        });

        // When
        boolean result = adminService.createAdminInvite(inviteResponse);

        // Then
        assertThat(result).isTrue();
    }

    @Test
    void createAdminInvite_ShouldSendInviteResponseToApi() {
        // Given
        ResponseEntity<Boolean> response = new ResponseEntity<>(true, HttpStatus.OK);
        when(restTemplate.exchange(
                eq(exigerApiUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(boolean.class)
        )).thenAnswer(invocation -> {
            HttpEntity<?> httpEntity = invocation.getArgument(2);
            Object body = httpEntity.getBody();
            assertThat(body).isNotNull();
            assertThat(body).isInstanceOf(InviteResponse.class);
            InviteResponse sentResponse = (InviteResponse) body;
            assertThat(sentResponse.getRegistrationUrl()).isEqualTo(inviteResponse.getRegistrationUrl());
            assertThat(sentResponse.getExpiresAt()).isEqualTo(inviteResponse.getExpiresAt());
            return response;
        });

        // When
        boolean result = adminService.createAdminInvite(inviteResponse);

        // Then
        assertThat(result).isTrue();
        verify(restTemplate).exchange(
                eq(exigerApiUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(boolean.class)
        );
    }

    @Test
    void createAdminInvite_With201CreatedStatus_ShouldReturnTrue() {
        // Given
        ResponseEntity<Boolean> response = new ResponseEntity<>(true, HttpStatus.CREATED);
        when(restTemplate.exchange(
                eq(exigerApiUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(boolean.class)
        )).thenReturn(response);

        // When
        boolean result = adminService.createAdminInvite(inviteResponse);

        // Then
        assertThat(result).isTrue();
    }

    @Test
    void createAdminInvite_With500InternalServerError_ShouldReturnFalse() {
        // Given
        ResponseEntity<Boolean> response = new ResponseEntity<>(false, HttpStatus.INTERNAL_SERVER_ERROR);
        when(restTemplate.exchange(
                eq(exigerApiUrl),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(boolean.class)
        )).thenReturn(response);

        // When
        boolean result = adminService.createAdminInvite(inviteResponse);

        // Then
        assertThat(result).isFalse();
    }

    // ========== getAdminUsers TESTS ==========

    @Test
    void getAdminUsers_ShouldReturnPagedResponses() {
        Page<UserAccess> page = new PageImpl<>(List.of(userAccess1, userAccess2));
        when(userAccessService.getFilteredUserAccess(eq(1L), isNull(), isNull(), isNull(), isNull(), any(Pageable.class)))
            .thenReturn(page);

        Pageable pageable = PageRequest.of(0, 10);
        Page<AdminUserResponse> result = adminService.getAdminUsers(request, pageable);

        assertThat(result).isNotNull();
        assertThat(result.getContent()).hasSize(2);

        AdminUserResponse response1 = result.getContent().get(0);
        assertThat(response1.getUserEmail()).isEqualTo("user1@example.com");
        assertThat(response1.getFirstName()).isEqualTo("John");
        assertThat(response1.getLastName()).isEqualTo("Doe");
        assertThat(response1.getUserRole()).isEqualTo(UserRole.ADMIN);
        assertThat(response1.getDateAccountCreated()).isEqualTo(Instant.parse("2023-01-01T00:00:00Z"));
        assertThat(response1.getDateAccessCreated()).isEqualTo(Instant.parse("2023-03-01T00:00:00Z"));
        assertThat(response1.getDateAccessUpdated()).isEqualTo(Instant.parse("2023-03-10T00:00:00Z"));
        assertThat(response1.getClientSupplierId()).isEqualTo(50L);
        assertThat(response1.getUserAccessId()).isEqualTo(10L);

        AdminUserResponse response2 = result.getContent().get(1);
        assertThat(response2.getUserEmail()).isEqualTo("user2@example.com");
        assertThat(response2.getFirstName()).isEqualTo("Jane");
        assertThat(response2.getLastName()).isEqualTo("Smith");
        assertThat(response2.getUserRole()).isEqualTo(UserRole.BASE);
        assertThat(response2.getClientSupplierId()).isEqualTo(50L);
        assertThat(response2.getUserAccessId()).isEqualTo(20L);
    }

    @Test
    void getAdminUsers_WhenNoAccess_ShouldReturnEmptyPage() {
        Page<UserAccess> page = new PageImpl<>(Collections.emptyList());
        when(userAccessService.getFilteredUserAccess(eq(1L), isNull(), isNull(), isNull(), isNull(), any(Pageable.class)))
            .thenReturn(page);

        Pageable pageable = PageRequest.of(0, 10);
        Page<AdminUserResponse> result = adminService.getAdminUsers(request, pageable);

        assertThat(result).isNotNull();
        assertThat(result.getContent()).isEmpty();
        assertThat(result.getTotalElements()).isEqualTo(0);
    }

    @Test
    void getAdminUsers_WhenClientSupplierIdDoesNotExist_ShouldThrowRelationshipNotFound() {
        Long nonExistentId = 999L;
        AdminUserRequest request2 = new AdminUserRequest();
        request2.setClientSupplierId(nonExistentId);

        Pageable pageable = PageRequest.of(0, 10);

        // Mock the service to throw the exception
        when(userAccessService.getFilteredUserAccess(nonExistentId, null, null, null, null, pageable))
            .thenThrow(new RelationshipNotFoundException(nonExistentId));

        // Verify that AdminService propagates the exception
        RelationshipNotFoundException exception = assertThrows(
            RelationshipNotFoundException.class,
            () -> adminService.getAdminUsers(request2, pageable)
        );

        assertThat(exception.getMessage()).contains(nonExistentId.toString());
    }
}

