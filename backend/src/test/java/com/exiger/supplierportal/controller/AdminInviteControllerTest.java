package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.config.ApiTokenValidator;
import com.exiger.supplierportal.dto.clientsupplier.request.AdminInviteRequest;
import com.exiger.supplierportal.dto.clientsupplier.request.InviteRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.InviteResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.AdminInviteResponse;
import com.exiger.supplierportal.exception.AccessDeniedException;
import com.exiger.supplierportal.exception.InvalidApiTokenException;
import com.exiger.supplierportal.security.AccessEvaluator;
import com.exiger.supplierportal.service.AdminInviteService;
import com.exiger.supplierportal.service.InviteService;
import com.exiger.supplierportal.enums.UserRole;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Duration;
import java.time.Instant;

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = { "api.token=test-token-123" })
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AdminInviteControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private InviteService inviteService;

    @MockitoBean
    private AdminInviteService adminInviteService;

    @MockitoBean
    private AccessEvaluator accessEvaluator;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void createInvite_WithValidRequest_ShouldReturnOk() throws Exception {
        // Given
        AdminInviteRequest request = new AdminInviteRequest();
        request.setClientId("CLIENT-001");
        request.setSupplierId("SUP-123");
        request.setInviterEmail("admin@supplier.com");
        request.setInviteeEmail("test@supplier.com");
        request.setUserRole(UserRole.ADMIN);

        InviteResponse response = new InviteResponse();
        response.setRegistrationUrl("https://portal.example.com/register?token=abc-123");
        response.setExpiresAt(Instant.now().plus(Duration.ofHours(24)));

        when(accessEvaluator.isAdmin("CLIENT-001", "SUP-123")).thenReturn(true);
        when(inviteService.createInvite(any(InviteRequest.class))).thenReturn(response);

        // When & Then
        mockMvc.perform(post("/api/admin/invite")
                .header("Authorization", "Bearer test-token-123")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.registrationUrl").value("https://portal.example.com/register?token=abc-123"))
                .andExpect(jsonPath("$.expiresAt").exists())
                .andExpect(jsonPath("$.inviterEmail").value("admin@supplier.com"))
                .andExpect(jsonPath("$.inviteeEmail").value("test@supplier.com"));
    }

    @Test
    void createInvite_WithMissingAuthHeader_ShouldReturnUnauthorized() throws Exception {
        // Given
        AdminInviteRequest request = new AdminInviteRequest();
        request.setClientId("CLIENT-001");
        request.setSupplierId("SUP-123");
        request.setInviterEmail("admin@supplier.com");
        request.setInviteeEmail("test@supplier.com");
        request.setUserRole(UserRole.ADMIN);

        when(accessEvaluator.isAdmin("CLIENT-001", "SUP-123")).thenReturn(true);

        // When & Then
        mockMvc.perform(post("/api/admin/invite")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void createInvite_WithInvalidToken_ShouldReturnUnauthorized() throws Exception {
        // Given
        AdminInviteRequest request = new AdminInviteRequest();
        request.setClientId("CLIENT-001");
        request.setSupplierId("SUP-123");
        request.setInviterEmail("admin@supplier.com");
        request.setInviteeEmail("test@supplier.com");
        request.setUserRole(UserRole.ADMIN);

        when(accessEvaluator.isAdmin("CLIENT-001", "SUP-123")).thenReturn(true);

        // When & Then
        mockMvc.perform(post("/api/admin/invite")
                .header("Authorization", "Bearer invalid-token")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void createInvite_WithMissingClientId_ShouldReturnBadRequest() throws Exception {
        // Given
        AdminInviteRequest request = new AdminInviteRequest();
        // clientId is null
        request.setSupplierId("SUP-123");
        request.setInviterEmail("admin@supplier.com");
        request.setInviteeEmail("test@supplier.com");
        request.setUserRole(UserRole.ADMIN);

        when(accessEvaluator.isAdmin("CLIENT-001", "SUP-123")).thenReturn(true);

        // When & Then
        mockMvc.perform(post("/api/admin/invite")
                .header("Authorization", "Bearer test-token-123")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createInvite_WithMissingSupplierId_ShouldReturnBadRequest() throws Exception {
        // Given
        AdminInviteRequest request = new AdminInviteRequest();
        request.setClientId("CLIENT-001");
        // supplierId is null
        request.setInviterEmail("admin@supplier.com");
        request.setInviteeEmail("test@supplier.com");
        request.setUserRole(UserRole.ADMIN);

        when(accessEvaluator.isAdmin("CLIENT-001", "SUP-123")).thenReturn(true);

        // When & Then
        mockMvc.perform(post("/api/admin/invite")
                .header("Authorization", "Bearer test-token-123")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createInvite_WithMissingInviteeEmail_ShouldReturnBadRequest() throws Exception {
        // Given
        AdminInviteRequest request = new AdminInviteRequest();
        request.setClientId("CLIENT-001");
        request.setSupplierId("SUP-123");
        request.setInviterEmail("admin@supplier.com");
        // inviteeEmail is null
        request.setUserRole(UserRole.ADMIN);

        when(accessEvaluator.isAdmin("CLIENT-001", "SUP-123")).thenReturn(true);

        // When & Then
        mockMvc.perform(post("/api/admin/invite")
                .header("Authorization", "Bearer test-token-123")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createInvite_WithMissingUserRole_ShouldReturnBadRequest() throws Exception {
        // Given
        AdminInviteRequest request = new AdminInviteRequest();
        request.setClientId("CLIENT-001");
        request.setSupplierId("SUP-123");
        request.setInviterEmail("admin@supplier.com");
        request.setInviteeEmail("test@supplier.com");
        // user role is missing

        // When & Then
        mockMvc.perform(post("/api/admin/invite")
                .header("Authorization", "Bearer test-token-123")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isBadRequest());
    }

    @Test
    void createInvite_WithInvalidEmailFormat_ShouldReturnBadRequest() throws Exception {
        // Given
        AdminInviteRequest request = new AdminInviteRequest();
        request.setClientId("CLIENT-001");
        request.setSupplierId("SUP-123");
        request.setInviterEmail("admin@supplier.com");
        request.setInviteeEmail("invalid-email"); // Invalid email format
        request.setUserRole(UserRole.ADMIN);

        when(accessEvaluator.isAdmin("CLIENT-001", "SUP-123")).thenReturn(true);

        // When & Then
        mockMvc.perform(post("/api/admin/invite")
                .header("Authorization", "Bearer test-token-123")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createInvite_WithNonAdminUser_ShouldReturnForbidden() throws Exception {
        // Given
        AdminInviteRequest request = new AdminInviteRequest();
        request.setClientId("CLIENT-001");
        request.setSupplierId("SUP-123");
        request.setInviterEmail("admin@supplier.com");
        request.setInviteeEmail("test@supplier.com");
        request.setUserRole(UserRole.ADMIN);

        when(accessEvaluator.isAdmin("CLIENT-001", "SUP-123")).thenReturn(false);

        // When & Then
        mockMvc.perform(post("/api/admin/invite")
                .header("Authorization", "Bearer test-token-123")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden())
                .andExpect(content().string(containsString("User does not have admin access")));
    }

    @Test
    void createInvite_WithNonExistentRelationship_ShouldReturnBadRequest() throws Exception {
        // Given
        AdminInviteRequest request = new AdminInviteRequest();
        request.setClientId("CLIENT-001");
        request.setSupplierId("SUP-123");
        request.setInviterEmail("admin@supplier.com");
        request.setInviteeEmail("test@supplier.com");
        request.setUserRole(UserRole.ADMIN);

        when(accessEvaluator.isAdmin("CLIENT-001", "SUP-123"))
                .thenThrow(new IllegalArgumentException("Client-supplier relationship not found"));

        // When & Then
        mockMvc.perform(post("/api/admin/invite")
                .header("Authorization", "Bearer test-token-123")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(containsString("Client-supplier relationship not found")));
    }

    @Test
    void createInvite_WhenInviteServiceFails_ShouldReturnBadRequest() throws Exception {
        // Given
        AdminInviteRequest request = new AdminInviteRequest();
        request.setClientId("CLIENT-001");
        request.setSupplierId("SUP-123");
        request.setInviterEmail("admin@supplier.com");
        request.setInviteeEmail("test@supplier.com");
        request.setUserRole(UserRole.ADMIN);

        when(accessEvaluator.isAdmin("CLIENT-001", "SUP-123")).thenReturn(true);
        when(inviteService.createInvite(any(InviteRequest.class)))
                .thenThrow(new IllegalArgumentException("Client not found with ID: CLIENT-001"));

        // When & Then
        mockMvc.perform(post("/api/admin/invite")
                .header("Authorization", "Bearer test-token-123")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(containsString("Client not found")));
    }

    // Note: This test is commented out because adminInviteService.createAdminInvite is currently commented out in the controller
    // @Test
    // void createInvite_WhenAdminInviteServiceFails_ShouldReturnBadRequest() throws Exception {
    //     // Given
    //     AdminInviteRequest request = new AdminInviteRequest();
    //     request.setClientId("CLIENT-001");
    //     request.setSupplierId("SUP-123");
    //     request.setInviterEmail("admin@supplier.com");
    //     request.setInviteeEmail("test@supplier.com");
    //
    //     InviteResponse response = new InviteResponse();
    //     response.setRegistrationUrl("https://portal.example.com/register?token=abc-123");
    //     response.setExpiresAt(Instant.now().plus(Duration.ofHours(24)));
    //
    //     when(accessEvaluator.isAdmin("CLIENT-001", "SUP-123")).thenReturn(true);
    //     when(inviteService.createInvite(any(InviteRequest.class))).thenReturn(response);
    //     when(adminInviteService.createAdminInvite(any(InviteResponse.class))).thenReturn(false);
    //
    //     // When & Then
    //     mockMvc.perform(post("/api/admin/invite")
    //             .header("Authorization", "Bearer test-token-123")
    //             .contentType(MediaType.APPLICATION_JSON)
    //             .content(objectMapper.writeValueAsString(request)))
    //             .andExpect(status().isBadRequest())
    //             .andExpect(content().string(containsString("Failed to send invitation email via Exiger API")));
    // }

    @Test
    void createInvite_WithInvalidJson_ShouldReturnBadRequest() throws Exception {
        // Given
        String invalidJson = "{ invalid json }";

        // When & Then
        mockMvc.perform(post("/api/admin/invite")
                .header("Authorization", "Bearer test-token-123")
                .contentType(MediaType.APPLICATION_JSON)
                .content(invalidJson))
                .andExpect(status().isBadRequest());
    }
}

