package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.config.ApiTokenValidator;
import com.exiger.supplierportal.dto.clientsupplier.request.AdminInviteRequest;
import com.exiger.supplierportal.dto.clientsupplier.request.AdminUserRequest;
import com.exiger.supplierportal.dto.clientsupplier.request.InviteRequest;
import com.exiger.supplierportal.dto.clientsupplier.request.UpdateUserRoleRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.AdminUserResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.InviteResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.UserAccessResponse;
import com.exiger.supplierportal.exception.InvalidApiTokenException;
import com.exiger.supplierportal.exception.RelationshipNotFoundException;
import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.model.UserAccess;
import com.exiger.supplierportal.repository.UserAccessRepository;
import com.exiger.supplierportal.security.AccessEvaluator;
import com.exiger.supplierportal.service.AdminService;
import com.exiger.supplierportal.service.InviteService;
import com.exiger.supplierportal.enums.GlobalRole;
import com.exiger.supplierportal.enums.UserRole;
import com.exiger.supplierportal.service.UserAccessService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.mockito.Mockito.mock;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = { "api.token=test-token-123" })
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AdminControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private InviteService inviteService;

    @MockitoBean
    private AdminService adminService;

    @MockitoBean
    private AccessEvaluator accessEvaluator;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private ApiTokenValidator apiTokenValidator;

    @MockitoBean
    private UserAccessRepository userAccessRepository;

    @MockitoBean
    private UserAccessService userAccessService;

    private RequestPostProcessor mockAuthentication(String userEmail) {
        OidcUser oidcUser = mock(OidcUser.class);
        when(oidcUser.getAttribute("preferred_username")).thenReturn(userEmail);

        Authentication auth =
            new UsernamePasswordAuthenticationToken(oidcUser, null, List.of());

        return SecurityMockMvcRequestPostProcessors.authentication(auth);
    }


    // ========== POST api/admin/invite TESTS ==========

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
                .with(mockAuthentication("test@example.com"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.registrationUrl").value("https://portal.example.com/register?token=abc-123"))
                .andExpect(jsonPath("$.expiresAt").exists())
                .andExpect(jsonPath("$.inviterEmail").value("admin@supplier.com"))
                .andExpect(jsonPath("$.inviteeEmail").value("test@supplier.com"));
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
                .with(mockAuthentication("test@example.com"))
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
                .with(mockAuthentication("test@example.com"))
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
                .with(mockAuthentication("test@example.com"))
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
                .with(mockAuthentication("test@example.com"))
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
                .with(mockAuthentication("test@example.com"))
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
                .with(mockAuthentication("test@example.com"))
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
                .with(mockAuthentication("test@example.com"))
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
                .with(mockAuthentication("test@example.com"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(containsString("Client not found")));
    }

    // Note: This test is commented out because adminService.createAdminInvite is currently commented out in the controller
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
    //     when(adminService.createAdminInvite(any(InviteResponse.class))).thenReturn(false);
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
                .with(mockAuthentication("test@example.com"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(invalidJson))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createInvite_WithGlobalRole_ShouldReturnOk() throws Exception {
        // Given
        AdminInviteRequest request = new AdminInviteRequest();
        request.setClientId("CLIENT-001");
        request.setSupplierId("SUP-123");
        request.setInviterEmail("admin@supplier.com");
        request.setInviteeEmail("test@supplier.com");
        request.setUserRole(UserRole.ADMIN);
        request.setGlobalRole(GlobalRole.GLOBAL_ADMIN);

        InviteResponse response = new InviteResponse();
        response.setRegistrationUrl("https://portal.example.com/register?token=abc-123");
        response.setExpiresAt(Instant.now().plus(Duration.ofHours(24)));

        when(accessEvaluator.isAdmin("CLIENT-001", "SUP-123")).thenReturn(true);
        when(inviteService.createInvite(any(InviteRequest.class))).thenReturn(response);

        // When & Then
        mockMvc.perform(post("/api/admin/invite")
                .with(mockAuthentication("test@example.com"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.registrationUrl").value("https://portal.example.com/register?token=abc-123"));
    }

    @Test
    void createInvite_WithoutGlobalRole_ShouldReturnOk() throws Exception {
        // Given
        AdminInviteRequest request = new AdminInviteRequest();
        request.setClientId("CLIENT-001");
        request.setSupplierId("SUP-123");
        request.setInviterEmail("admin@supplier.com");
        request.setInviteeEmail("test@supplier.com");
        request.setUserRole(UserRole.ADMIN);
        // globalRole intentionally not set

        InviteResponse response = new InviteResponse();
        response.setRegistrationUrl("https://portal.example.com/register?token=def-456");
        response.setExpiresAt(Instant.now().plus(Duration.ofHours(24)));

        when(accessEvaluator.isAdmin("CLIENT-001", "SUP-123")).thenReturn(true);
        when(inviteService.createInvite(any(InviteRequest.class))).thenReturn(response);

        // When & Then
        mockMvc.perform(post("/api/admin/invite")
                .with(mockAuthentication("test@example.com"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.registrationUrl").value("https://portal.example.com/register?token=def-456"));
    }

    // ========== GET api/admin/users TESTS ==========
        @Test
        void getAdminUsers_WithValidRequest_ShouldReturnOk() throws Exception {
        AdminUserResponse user1 = new AdminUserResponse();
        user1.setUserEmail("user1@example.com");
        user1.setFirstName("John");
        user1.setLastName("Doe");
        user1.setUserRole(UserRole.ADMIN);

        AdminUserResponse user2 = new AdminUserResponse();
        user2.setUserEmail("user2@example.com");
        user2.setFirstName("Jane");
        user2.setLastName("Smith");
        user2.setUserRole(UserRole.BASE);

        Page<AdminUserResponse> page = new PageImpl<>(List.of(user1, user2));

        when(accessEvaluator.isAdmin(1L)).thenReturn(true);
        doNothing().when(apiTokenValidator).validateApiToken("Bearer test-token-123");
        when(adminService.getAdminUsers(any(AdminUserRequest.class), any(Pageable.class)))
                .thenReturn(page);

        mockMvc.perform(get("/api/admin/users")
                .header("Authorization", "Bearer test-token-123")
                .param("clientSupplierId", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(2)))
                .andExpect(jsonPath("$.content[0].userEmail").value("user1@example.com"))
                .andExpect(jsonPath("$.content[1].userEmail").value("user2@example.com"));
        }

        @Test
        void getAdminUsers_WithFilters_ShouldReturnFilteredResults() throws Exception {
        AdminUserResponse user = new AdminUserResponse();
        user.setUserEmail("user@example.com");
        user.setFirstName("John");
        user.setLastName("Doe");
        user.setUserRole(UserRole.ADMIN);

        Page<AdminUserResponse> page = new PageImpl<>(List.of(user));

        when(accessEvaluator.isAdmin(1L)).thenReturn(true);
        doNothing().when(apiTokenValidator).validateApiToken("Bearer test-token-123");
        when(adminService.getAdminUsers(any(AdminUserRequest.class), any(Pageable.class)))
                .thenReturn(page);

        mockMvc.perform(get("/api/admin/users")
                .header("Authorization", "Bearer test-token-123")
                .param("clientSupplierId", "1")
                .param("firstName", "John")
                .param("lastName", "Doe")
                .param("email", "user@example.com")
                .param("userRole", "ADMIN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].firstName").value("John"))
                .andExpect(jsonPath("$.content[0].lastName").value("Doe"))
                .andExpect(jsonPath("$.content[0].userEmail").value("user@example.com"))
                .andExpect(jsonPath("$.content[0].userRole").value("ADMIN"));
        }

        @Test
        void getAdminUsers_MissingAuthHeader_ShouldReturnUnauthorized() throws Exception {
        mockMvc.perform(get("/api/admin/users")
                .param("clientSupplierId", "1"))
                .andExpect(status().isUnauthorized());
        }

        @Test
        void getAdminUsers_InvalidToken_ShouldReturnUnauthorized() throws Exception {
        Mockito.doThrow(new InvalidApiTokenException("Invalid token"))
                .when(apiTokenValidator).validateApiToken("Bearer invalid-token");

        mockMvc.perform(get("/api/admin/users")
                .header("Authorization", "Bearer invalid-token")
                .param("clientSupplierId", "1"))
                .andExpect(status().isUnauthorized());
        }

        @Test
        void getAdminUsers_NotAdmin_ShouldReturnForbidden() throws Exception {
        doNothing().when(apiTokenValidator).validateApiToken("Bearer test-token-123");
        when(accessEvaluator.isAdmin(1L)).thenReturn(false);

        mockMvc.perform(get("/api/admin/users")
                .header("Authorization", "Bearer test-token-123")
                .param("clientSupplierId", "1"))
                .andExpect(status().isForbidden());
        }

        @Test
        void getAdminUsers_ClientSupplierNotFound_ShouldReturnNotFound() throws Exception {
        doNothing().when(apiTokenValidator).validateApiToken("Bearer test-token-123");
        when(accessEvaluator.isAdmin(999L)).thenReturn(true);
        when(adminService.getAdminUsers(any(AdminUserRequest.class), any(Pageable.class)))
                .thenThrow(new RelationshipNotFoundException(999L));

        mockMvc.perform(get("/api/admin/users")
                .header("Authorization", "Bearer test-token-123")
                .param("clientSupplierId", "999"))
                .andExpect(status().isNotFound());
        }

    @Test
    void updateUserAccessAndAccount_WithValidRequest_ShouldReturnOk() throws Exception {
        Long id = 10L;

        UpdateUserRoleRequest req = new UpdateUserRoleRequest();
        req.setUserRole(UserRole.ADMIN);

        ClientSupplier relationship = new ClientSupplier();
        relationship.setId(555L);

        UserAccess access = new UserAccess();
        access.setId(id);
        access.setClientSupplier(relationship);

        UserAccessResponse response = new UserAccessResponse();
        response.setId(id);
        response.setUserRole(UserRole.ADMIN);

        when(userAccessRepository.findById(id)).thenReturn(Optional.of(access));
        when(accessEvaluator.isAdmin(555L)).thenReturn(true);
        when(userAccessService.updateUserAccessAndAccount(eq(id), any(UpdateUserRoleRequest.class)))
                .thenReturn(response);

        mockMvc.perform(
            patch("/api/admin/user-access/{id}", id)
                .with(mockAuthentication("test@example.com"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req))
        )
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(id))
            .andExpect(jsonPath("$.userRole").value("ADMIN"));
    }

    @Test
    void updateUserAccessAndAccount_WhenUserAccessNotFound_ShouldReturnBadRequest() throws Exception {
    Long id = 99L;

    when(userAccessRepository.findById(id)).thenReturn(Optional.empty());

    UpdateUserRoleRequest req = new UpdateUserRoleRequest();

    mockMvc.perform(
        patch("/api/admin/user-access/{id}", id)
            .with(mockAuthentication("test@example.com"))
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(req)))
        .andExpect(status().isBadRequest());
    }


    @Test
    void updateUserAccessAndAccount_WhenNotAdmin_ShouldReturnForbidden() throws Exception {
    Long id = 20L;

    ClientSupplier relationship = new ClientSupplier();
    relationship.setId(111L);

    UserAccess access = new UserAccess();
    access.setId(id);
    access.setClientSupplier(relationship);

    when(userAccessRepository.findById(id)).thenReturn(Optional.of(access));
    when(accessEvaluator.isAdmin(111L)).thenReturn(false);

    UpdateUserRoleRequest req = new UpdateUserRoleRequest();

    mockMvc.perform(
        patch("/api/admin/user-access/{id}", id)
            .with(mockAuthentication("test@example.com"))
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(req))
    )
        .andExpect(status().isForbidden())
        .andExpect(content().string(containsString("Only admin users can update user access and account information")));
    }

    @Test
    void updateUserAccessAndAccount_WhenServiceThrowsBadRequest_ShouldReturnBadRequest() throws Exception {
    Long id = 30L;

    ClientSupplier relationship = new ClientSupplier();
    relationship.setId(222L);

    UserAccess access = new UserAccess();
    access.setId(id);
    access.setClientSupplier(relationship);

    UpdateUserRoleRequest req = new UpdateUserRoleRequest();

    when(userAccessRepository.findById(id)).thenReturn(Optional.of(access));
    when(accessEvaluator.isAdmin(222L)).thenReturn(true);
    when(userAccessService.updateUserAccessAndAccount(eq(id), any()))
            .thenThrow(new IllegalArgumentException("Invalid update"));

    mockMvc.perform(
        patch("/api/admin/user-access/{id}", id)
            .with(mockAuthentication("test@example.com"))
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(req))
    )
        .andExpect(status().isBadRequest())
        .andExpect(content().string(containsString("Invalid update")));
    }
}

