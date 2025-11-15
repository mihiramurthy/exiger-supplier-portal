package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.clientsupplier.response.InviteResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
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

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminInviteServiceTest {

    @Mock
    private RestTemplate restTemplate;

    @InjectMocks
    private AdminInviteService adminInviteService;

    private InviteResponse inviteResponse;
    private final String exigerApiUrl = "https://api.exiger.com/invite";
    private final String exigerApiToken = "test-api-token";

    @BeforeEach
    void setUp() {
        inviteResponse = new InviteResponse();
        inviteResponse.setRegistrationUrl("https://portal.example.com/register?token=abc-123");
        inviteResponse.setExpiresAt(Instant.now().plus(Duration.ofHours(24)));

        // Inject configuration values
        ReflectionTestUtils.setField(adminInviteService, "exigerApiUrl", exigerApiUrl);
        ReflectionTestUtils.setField(adminInviteService, "exigerApiToken", exigerApiToken);
    }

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
        boolean result = adminInviteService.createAdminInvite(inviteResponse);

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
        ReflectionTestUtils.setField(adminInviteService, "exigerApiUrl", "");

        // When
        boolean result = adminInviteService.createAdminInvite(inviteResponse);

        // Then
        assertThat(result).isFalse();
        verify(restTemplate, never()).exchange(anyString(), any(HttpMethod.class), any(HttpEntity.class), any(Class.class));
    }

    @Test
    void createAdminInvite_WithNullApiUrl_ShouldReturnFalse() {
        // Given
        ReflectionTestUtils.setField(adminInviteService, "exigerApiUrl", null);

        // When
        boolean result = adminInviteService.createAdminInvite(inviteResponse);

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
        boolean result = adminInviteService.createAdminInvite(inviteResponse);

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
        boolean result = adminInviteService.createAdminInvite(inviteResponse);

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
        boolean result = adminInviteService.createAdminInvite(inviteResponse);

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
        boolean result = adminInviteService.createAdminInvite(inviteResponse);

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
        boolean result = adminInviteService.createAdminInvite(inviteResponse);

        // Then
        assertThat(result).isTrue();
    }

    @Test
    void createAdminInvite_WithoutApiToken_ShouldNotIncludeAuthorizationHeader() {
        // Given
        ReflectionTestUtils.setField(adminInviteService, "exigerApiToken", "");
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
        boolean result = adminInviteService.createAdminInvite(inviteResponse);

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
        boolean result = adminInviteService.createAdminInvite(inviteResponse);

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
        boolean result = adminInviteService.createAdminInvite(inviteResponse);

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
        boolean result = adminInviteService.createAdminInvite(inviteResponse);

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
        boolean result = adminInviteService.createAdminInvite(inviteResponse);

        // Then
        assertThat(result).isFalse();
    }
}

