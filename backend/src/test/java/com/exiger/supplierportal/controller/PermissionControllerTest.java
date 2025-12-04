package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.clientsupplier.response.UserPermissionResponse;
import com.exiger.supplierportal.enums.SupplierStatus;
import com.exiger.supplierportal.enums.UserRole;
import com.exiger.supplierportal.exception.RelationshipNotFoundException;
import com.exiger.supplierportal.service.UserAccessService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.util.ArrayList;
import java.util.List;

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc(addFilters = false)
@ActiveProfiles("test")
class PermissionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserAccessService userAccessService;

    private RequestPostProcessor mockAuthentication(String userEmail) {
        return request -> {
            Authentication authentication = mock(Authentication.class);
            OidcUser oidcUser = mock(OidcUser.class);
            when(authentication.getPrincipal()).thenReturn(oidcUser);
            when(oidcUser.getAttribute("preferred_username")).thenReturn(userEmail);
            request.setUserPrincipal(authentication);
            return request;
        };
    }

    @Test
    void getUserPermissions_WithNoFilters_ShouldReturnAllPermissions() throws Exception {
        // Given
        String userEmail = "test@example.com";
        List<UserPermissionResponse> permissions = new ArrayList<>();
        
        UserPermissionResponse permission1 = new UserPermissionResponse();
        permission1.setId(1L);
        permission1.setClientSupplierId(10L);
        permission1.setClientId("client1");
        permission1.setClientName("Client One");
        permission1.setSupplierId("supplier1");
        permission1.setSupplierName("Supplier One");
        permission1.setSupplierStatus(SupplierStatus.ONBOARDING);
        permission1.setUserEmail(userEmail);
        permission1.setUserRole(UserRole.ADMIN);
        permissions.add(permission1);

        UserPermissionResponse permission2 = new UserPermissionResponse();
        permission2.setId(2L);
        permission2.setClientSupplierId(20L);
        permission2.setClientId("client2");
        permission2.setClientName("Client Two");
        permission2.setSupplierId("supplier2");
        permission2.setSupplierName("Supplier Two");
        permission2.setSupplierStatus(SupplierStatus.APPROVED);
        permission2.setUserEmail(userEmail);
        permission2.setUserRole(UserRole.BASE);
        permissions.add(permission2);

        when(userAccessService.getUserPermissions(eq(userEmail), eq(null), eq(null)))
                .thenReturn(permissions);

        // When & Then
        mockMvc.perform(get("/api/permissions")
                .with(mockAuthentication(userEmail)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].clientId").value("client1"))
                .andExpect(jsonPath("$[0].clientName").value("Client One"))
                .andExpect(jsonPath("$[0].supplierId").value("supplier1"))
                .andExpect(jsonPath("$[0].supplierName").value("Supplier One"))
                .andExpect(jsonPath("$[0].supplierStatus").value("ONBOARDING"))
                .andExpect(jsonPath("$[0].userEmail").value(userEmail))
                .andExpect(jsonPath("$[0].userRole").value("ADMIN"))
                .andExpect(jsonPath("$[1].clientId").value("client2"))
                .andExpect(jsonPath("$[1].clientName").value("Client Two"))
                .andExpect(jsonPath("$[1].supplierId").value("supplier2"))
                .andExpect(jsonPath("$[1].supplierName").value("Supplier Two"))
                .andExpect(jsonPath("$[1].supplierStatus").value("APPROVED"))
                .andExpect(jsonPath("$[1].userEmail").value(userEmail))
                .andExpect(jsonPath("$[1].userRole").value("BASE"));
    }

    @Test
    void getUserPermissions_WithClientIdAndSupplierId_ShouldReturnFilteredPermissions() throws Exception {
        // Given
        String userEmail = "test@example.com";
        String clientId = "client1";
        String supplierId = "supplier1";
        
        List<UserPermissionResponse> permissions = new ArrayList<>();
        UserPermissionResponse permission = new UserPermissionResponse();
        permission.setId(1L);
        permission.setClientSupplierId(10L);
        permission.setClientId(clientId);
        permission.setClientName("Client One");
        permission.setSupplierId(supplierId);
        permission.setSupplierName("Supplier One");
        permission.setSupplierStatus(SupplierStatus.ONBOARDING);
        permission.setUserEmail(userEmail);
        permission.setUserRole(UserRole.ADMIN);
        permissions.add(permission);

        when(userAccessService.getUserPermissions(eq(userEmail), eq(clientId), eq(supplierId)))
                .thenReturn(permissions);

        // When & Then
        mockMvc.perform(get("/api/permissions")
                .param("clientId", clientId)
                .param("supplierId", supplierId)
                .with(mockAuthentication(userEmail)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].clientId").value(clientId))
                .andExpect(jsonPath("$[0].clientName").value("Client One"))
                .andExpect(jsonPath("$[0].supplierId").value(supplierId))
                .andExpect(jsonPath("$[0].supplierName").value("Supplier One"))
                .andExpect(jsonPath("$[0].supplierStatus").value("ONBOARDING"))
                .andExpect(jsonPath("$[0].userEmail").value(userEmail))
                .andExpect(jsonPath("$[0].userRole").value("ADMIN"));
    }

    @Test
    void getUserPermissions_WithNonExistentRelationship_ShouldReturnNotFound() throws Exception {
        // Given
        String userEmail = "test@example.com";
        String clientId = "nonexistent-client";
        String supplierId = "nonexistent-supplier";

        when(userAccessService.getUserPermissions(eq(userEmail), eq(clientId), eq(supplierId)))
                .thenThrow(new RelationshipNotFoundException(clientId, supplierId));

        // When & Then
        mockMvc.perform(get("/api/permissions")
                .param("clientId", clientId)
                .param("supplierId", supplierId)
                .with(mockAuthentication(userEmail)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value(containsString("Relationship not found")));
    }

    @Test
    void getUserPermissions_WithOnlySupplierId_ShouldReturnBadRequest() throws Exception {
        // Given
        String userEmail = "test@example.com";

        // When & Then
        mockMvc.perform(get("/api/permissions")
                .param("supplierId", "supplier1")
                .with(mockAuthentication(userEmail)))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(containsString("Both clientId and supplierId must be provided together")));
    }

    @Test
    void getUserPermissions_WithOnlyClientId_ShouldReturnBadRequest() throws Exception {
        // Given
        String userEmail = "test@example.com";
        String clientId = "client1";

        // When & Then
        mockMvc.perform(get("/api/permissions")
                .param("clientId", clientId)
                .with(mockAuthentication(userEmail)))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(containsString("Both clientId and supplierId must be provided together")));
    }

    @Test
    void getUserPermissions_WithEmptyClientId_ShouldReturnBadRequest() throws Exception {
        // Given
        String userEmail = "test@example.com";

        // When & Then
        mockMvc.perform(get("/api/permissions")
                .param("clientId", "")
                .param("supplierId", "supplier1")
                .with(mockAuthentication(userEmail)))
            .andExpect(status().isBadRequest())
            .andExpect(content().string(containsString("Both clientId and supplierId must be provided together")));
    }

    @Test
    void getUserPermissions_WithEmptySupplierId_ShouldReturnBadRequest() throws Exception {
        // Given
        String userEmail = "test@example.com";

        // When & Then
        mockMvc.perform(get("/api/permissions")
                .param("clientId", "client1")
                .param("supplierId", "")
                .with(mockAuthentication(userEmail)))
            .andExpect(status().isBadRequest())
            .andExpect(content().string(containsString("Both clientId and supplierId must be provided together")));
    }

    @Test
    void getUserPermissions_WithEmptyResult_ShouldReturnEmptyList() throws Exception {
        // Given
        String userEmail = "test@example.com";
        List<UserPermissionResponse> emptyPermissions = new ArrayList<>();

        when(userAccessService.getUserPermissions(eq(userEmail), eq(null), eq(null)))
                .thenReturn(emptyPermissions);

        // When & Then
        mockMvc.perform(get("/api/permissions")
                .with(mockAuthentication(userEmail)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

}
