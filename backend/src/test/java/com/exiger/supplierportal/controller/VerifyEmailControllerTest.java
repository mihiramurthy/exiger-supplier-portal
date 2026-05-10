package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.clientsupplier.request.VerifyEmailRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.ClientSupplierResponse;
import com.exiger.supplierportal.enums.GlobalRole;
import com.exiger.supplierportal.enums.SupplierStatus;
import com.exiger.supplierportal.enums.UserRole;
import com.exiger.supplierportal.exception.ApiExceptionHandler;
import com.exiger.supplierportal.exception.RegistrationException;
import com.exiger.supplierportal.model.Client;
import com.exiger.supplierportal.model.Registration;
import com.exiger.supplierportal.service.VerifyEmailService;
import com.exiger.supplierportal.service.UserAccessService;
import com.exiger.supplierportal.service.UserAccountService;
import com.exiger.supplierportal.service.RegistrationService;
import com.exiger.supplierportal.service.ClientSupplierService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.test.web.servlet.result.MockMvcResultHandlers;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = { "app.frontend.dashboard.url=https://frontend.test/dashboard", "app.frontend.registrationError.url=https://frontend.test/error", "api.token=test-token-123"})
@AutoConfigureMockMvc
@Import(ApiExceptionHandler.class)
@ActiveProfiles("test")
class VerifyEmailControllerTest {

    @InjectMocks
    private VerifyEmailController verifyEmailController;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private VerifyEmailService verifyEmailService;

    @MockitoBean
    private RegistrationService registrationService;

    @MockitoBean
    private ClientSupplierService clientSupplierService;

    @MockitoBean
    private UserAccessService userAccessService;

    @MockitoBean
    private UserAccountService userAccountService;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${app.frontend.dashboard.url}")
    private String dashboardUrl;

    @Value("${app.frontend.registrationError.url}")
    private String registrationErrorUrl;

    @BeforeEach
    void setup() {
        // Inject the value into your controller explicitly
        ReflectionTestUtils.setField(verifyEmailController, "dashboardUrl", dashboardUrl);
        ReflectionTestUtils.setField(verifyEmailController, "registrationErrorUrl", registrationErrorUrl);
    }

    // ============================
    //  verifyEmail() POST tests
    // ============================

    @Test
    void verifyEmail_WithValidRequest_ShouldReturnOkAndEmailExistsTrue() throws Exception {
        // Given
        UUID token = UUID.randomUUID();
        VerifyEmailRequest request = new VerifyEmailRequest();
        request.setUserEmail("home-depot+wgraham1@terpmail.umd.edu");

        when(verifyEmailService.emailExists("home-depot+wgraham1@terpmail.umd.edu")).thenReturn(true);
        doNothing().when(verifyEmailService).validateRegistrationToken(token);

        // When & Then
        mockMvc.perform(post("/api/verify-email")
                .header("Authorization", "Bearer test-token-123")
                .param("token", token.toString())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value(token.toString()))
                .andExpect(jsonPath("$.emailExists").value(true));

        verify(verifyEmailService).validateRegistrationToken(token);
        verify(verifyEmailService).emailExists("home-depot+wgraham1@terpmail.umd.edu");
    }

    @Test
    void verifyEmail_WithEmailDoesNotExist_ShouldReturnEmailExistsFalse() throws Exception {
        UUID token = UUID.randomUUID();
        VerifyEmailRequest request = new VerifyEmailRequest();
        request.setUserEmail("newuser@test.com");

        when(verifyEmailService.emailExists("newuser@test.com")).thenReturn(false);
        doNothing().when(verifyEmailService).validateRegistrationToken(token);

        mockMvc.perform(post("/api/verify-email")
                .header("Authorization", "Bearer test-token-123")
                .param("token", token.toString())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.emailExists").value(false));
    }

    @Test
    void verifyEmail_WithInvalidTokenFormat_ShouldReturnBadRequest() throws Exception {
        VerifyEmailRequest request = new VerifyEmailRequest();
        request.setUserEmail("marriot+wgraham1@terpmail.umd.edu");

        mockMvc.perform(post("/api/verify-email")
                .header("Authorization", "Bearer test-token-123")
                .param("token", "not-a-uuid")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void verifyEmail_WithInvalidEmail_ShouldReturnBadRequest() throws Exception {
        UUID token = UUID.randomUUID();
        VerifyEmailRequest request = new VerifyEmailRequest();
        request.setUserEmail(""); // invalid

        mockMvc.perform(post("/api/verify-email")
                .header("Authorization", "Bearer test-token-123")
                .param("token", token.toString())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void verifyEmail_WithMissingAuthHeader_ShouldStillReturnOk() throws Exception {
        UUID token = UUID.randomUUID();
        VerifyEmailRequest request = new VerifyEmailRequest();
        request.setUserEmail("hello@test.com");

        when(verifyEmailService.emailExists("hello@test.com")).thenReturn(false);
        doNothing().when(verifyEmailService).validateRegistrationToken(token);

        mockMvc.perform(post("/api/verify-email")
                .param("token", token.toString())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.emailExists").value(false));
    }

    // ============================
    //  connectExistingUserToClient() POST tests
    // ============================
    private RequestPostProcessor mockAuthentication(String userEmail) {
        OidcUser oidcUser = mock(OidcUser.class);
        when(oidcUser.getAttribute("preferred_username")).thenReturn(userEmail);

        Authentication auth =
            new UsernamePasswordAuthenticationToken(oidcUser, null, List.of());

        return SecurityMockMvcRequestPostProcessors.authentication(auth);
    }

    @Test
    void connectExistingUserToClient_WithInvalidToken_ShouldRedirectToErrorUrl() throws Exception {
        UUID token = UUID.randomUUID();

        doThrow(new RegistrationException("Invalid or expired registration token"))
            .when(verifyEmailService)
            .validateRegistrationToken(token);

        mockMvc.perform(get("/api/verify-email/connect")
                .with(mockAuthentication("test@example.com"))
                .param("token", token.toString()))
            .andExpect(status().is3xxRedirection())
            .andExpect(redirectedUrlPattern(registrationErrorUrl + "/**"));
    }

    @Test
    void connectExistingUserToClient_UserAccessAlreadyExists_ShouldRedirectToDashboard() throws Exception {
        UUID token = UUID.randomUUID();

        doNothing().when(verifyEmailService).validateRegistrationToken(token);
        Client client = new Client();
        client.setClientId("C1");
        client.setClientName("Client Name");

        Registration registration = new Registration();
        registration.setId(1L);
        registration.setClient(client);
        registration.setToken(token);
        registration.setInviteEmail("invite@test.com");
        registration.setUserRole(UserRole.ADMIN);
        registration.setGlobalRole(GlobalRole.GLOBAL_ADMIN);
        registration.setSupplierId("S1");
        registration.setExpiration(Instant.now());

        when(registrationService.getRegistrationByToken(token)).thenReturn(registration);

        ClientSupplierResponse response = new ClientSupplierResponse();
        response.setId(2L);
        response.setClientId("C1");
        response.setSupplierId("S1");
        response.setSupplierName("Supplier Name");
        response.setStatus(SupplierStatus.ONBOARDING);

        when(clientSupplierService.getRelationshipByClientIdSupplierId("C1", "S1")).thenReturn(response);

        doThrow(new IllegalArgumentException("User access already exists between client-supplier relationship 2 and user test@example.com"))
            .when(userAccessService)
            .createUserAccess(any());

        mockMvc.perform(get("/api/verify-email/connect")
                .with(mockAuthentication("test@example.com"))
                .param("token", token.toString()))
            .andExpect(status().is3xxRedirection())
            .andExpect(redirectedUrl(dashboardUrl));

        verify(userAccountService).updateGlobalRole("test@example.com", GlobalRole.GLOBAL_ADMIN);
        verify(userAccessService).createUserAccess(argThat(request ->
            request.getClientSupplierId().equals(2L)
                && request.getUserEmail().equals("test@example.com")
                && request.getUserRole() == UserRole.ADMIN
        ));
    }

    @Test
    void connectExistingUserToClient_CreateUserAccessOtherException_ShouldRedirectToErrorUrl() throws Exception {
        UUID token = UUID.randomUUID();

        doNothing().when(verifyEmailService).validateRegistrationToken(token);
        Client client = new Client();
        client.setClientId("C1");
        client.setClientName("Client Name");

        Registration registration = new Registration();
        registration.setId(1L);
        registration.setClient(client);
        registration.setToken(token);
        registration.setInviteEmail("invite@test.com");
        registration.setUserRole(UserRole.ADMIN);
        registration.setGlobalRole(GlobalRole.GLOBAL_ADMIN);
        registration.setSupplierId("S1");
        registration.setExpiration(Instant.now());

        when(registrationService.getRegistrationByToken(token)).thenReturn(registration);

        ClientSupplierResponse response = new ClientSupplierResponse();
        response.setId(2L);
        response.setClientId("C1");
        response.setSupplierId("S1");
        response.setSupplierName("Supplier Name");
        response.setStatus(SupplierStatus.ONBOARDING);

        when(clientSupplierService.getRelationshipByClientIdSupplierId("C1", "S1")).thenReturn(response);

        doThrow(new IllegalArgumentException("User account does not exist for given email test@example.com"))
            .when(userAccessService)
            .createUserAccess(any());

        mockMvc.perform(get("/api/verify-email/connect")
                .with(mockAuthentication("test@example.com"))
                .param("token", token.toString()))
            .andExpect(status().is3xxRedirection())
            .andExpect(redirectedUrlPattern(registrationErrorUrl + "/**"));

        verify(userAccountService).updateGlobalRole("test@example.com", GlobalRole.GLOBAL_ADMIN);
        verify(userAccessService).createUserAccess(argThat(request ->
            request.getClientSupplierId().equals(2L)
                && request.getUserEmail().equals("test@example.com")
                && request.getUserRole() == UserRole.ADMIN
        ));
    }

    @Test
    void connectExistingUserToClient_Valid_ShouldSendRedirect() throws Exception {
        UUID token = UUID.randomUUID();

        doNothing().when(verifyEmailService).validateRegistrationToken(token);
        Client client = new Client();
        client.setClientId("C1");
        client.setClientName("Client Name");

        Registration registration = new Registration();
        registration.setId(1L);
        registration.setClient(client);
        registration.setToken(token);
        registration.setInviteEmail("invite@test.com");
        registration.setUserRole(UserRole.ADMIN);
        registration.setGlobalRole(null);
        registration.setSupplierId("S1");
        registration.setExpiration(Instant.now());

        when(registrationService.getRegistrationByToken(token)).thenReturn(registration);

        ClientSupplierResponse response = new ClientSupplierResponse();
        response.setId(2L);
        response.setClientId("C1");
        response.setSupplierId("S1");
        response.setSupplierName("Supplier Name");
        response.setStatus(SupplierStatus.ONBOARDING);

        when(clientSupplierService.getRelationshipByClientIdSupplierId("C1", "S1")).thenReturn(response);

        mockMvc.perform(get("/api/verify-email/connect")
                .with(mockAuthentication("test@example.com"))
                .param("token", token.toString()))
            .andExpect(status().is3xxRedirection())
            .andExpect(redirectedUrl(dashboardUrl));

        verify(userAccountService).updateGlobalRole("test@example.com", GlobalRole.DEFAULT);
        verify(userAccessService).createUserAccess(argThat(request ->
            request.getClientSupplierId().equals(2L)
                && request.getUserEmail().equals("test@example.com")
                && request.getUserRole() == UserRole.ADMIN
        ));
    }

}
