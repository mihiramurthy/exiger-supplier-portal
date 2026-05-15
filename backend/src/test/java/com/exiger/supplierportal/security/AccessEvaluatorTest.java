package com.exiger.supplierportal.security;

import com.exiger.supplierportal.enums.GlobalRole;
import com.exiger.supplierportal.enums.SupplierStatus;
import com.exiger.supplierportal.enums.UserRole;
import com.exiger.supplierportal.model.Client;
import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.repository.ClientSupplierRepository;
import com.exiger.supplierportal.repository.UserAccountRepository;
import com.exiger.supplierportal.repository.UserAccessRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AccessEvaluatorTest {
    @InjectMocks
    private AccessEvaluator accessEvaluator;

    @Mock
    private UserAccessRepository userAccessRepository;

    @Mock
    private ClientSupplierRepository clientSupplierRepository;

    @Mock
    private UserAccountRepository userAccountRepository;

    private ClientSupplier relationship;
    private Client client1;

    private void authenticate(String userEmail) {
        OidcUser oidcUser = mock(OidcUser.class);
        lenient().when(oidcUser.getAttribute("preferred_username")).thenReturn(userEmail);

        Authentication auth = new UsernamePasswordAuthenticationToken(
            oidcUser,
            null,
            List.of() // no authorities needed
        );

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
    }

    @BeforeEach
    void setup() {
        SecurityContextHolder.clearContext();

        client1 = new Client();
        client1.setClientId("C1");
        client1.setClientName("Home Depot");

        relationship = new ClientSupplier();
        relationship.setId(1L);
        relationship.setClient(client1);
        relationship.setSupplierId("S1");
        relationship.setSupplierName("Dirt Company");
        relationship.setStatus(SupplierStatus.ONBOARDING);

        lenient().when(clientSupplierRepository
            .findByClient_ClientIdAndSupplierId("C1", "S1"))
            .thenReturn(Optional.of(relationship));

        lenient().when(userAccountRepository.findGlobalRoleByUserEmail(anyString()))
            .thenReturn(Optional.empty());
    }

    // *** isAdmin() tests ***

    // isAdmin(clientSupplierId)
    @Test
    void isAdmin1_WhenIsAdmin_ReturnsTrue() {
        authenticate("a@test.com");

        when(userAccessRepository
            .existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRole(
                "a@test.com", 1L, UserRole.ADMIN))
            .thenReturn(true);

        boolean result = accessEvaluator.isAdmin(1L);

        assertTrue(result);
    }

    @Test
    void isAdmin1_WhenIsNotAdmin_ReturnsFalse() {
        authenticate("a@test.com");

        when(userAccessRepository
            .existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRole(
                "a@test.com", 1L, UserRole.ADMIN))
            .thenReturn(false);

        boolean result = accessEvaluator.isAdmin(1L);

        assertFalse(result);
    }

    @Test
    void isAdmin1_WhenNotAuthenticated_ReturnsFalse() {
        boolean result = accessEvaluator.isAdmin(1L);
        assertFalse(result);
    }

    @Test
    void isAdmin1_WhenClientSupplierIdIsNull_ReturnsFalse() {
        authenticate("a@test.com");

        boolean result = accessEvaluator.isAdmin(null);
        assertFalse(result);
    }

    @Test
    void isAdmin1_WhenGlobalAdminWithActiveRelationship_ReturnsTrue() {
        authenticate("globaladmin@test.com");

        when(userAccountRepository.findGlobalRoleByUserEmail("globaladmin@test.com"))
            .thenReturn(Optional.of(GlobalRole.GLOBAL_ADMIN));
        when(userAccessRepository.existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRoleNot(
            "globaladmin@test.com", 1L, UserRole.DEACTIVATED))
            .thenReturn(true);

        boolean result = accessEvaluator.isAdmin(1L);

        assertTrue(result);
    }

    @Test
    void isAdmin1_WhenGlobalDeactivated_ReturnsFalse() {
        authenticate("deactivated@test.com");

        when(userAccountRepository.findGlobalRoleByUserEmail("deactivated@test.com"))
            .thenReturn(Optional.of(GlobalRole.DEACTIVATED));

        boolean result = accessEvaluator.isAdmin(1L);

        assertFalse(result);
    }

    @Test
    void isAdmin1_WhenGlobalAdminButRelationshipInactive_ReturnsFalse() {
        authenticate("globaladmin@test.com");

        when(userAccountRepository.findGlobalRoleByUserEmail("globaladmin@test.com"))
            .thenReturn(Optional.of(GlobalRole.GLOBAL_ADMIN));
        when(userAccessRepository.existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRoleNot(
            "globaladmin@test.com", 1L, UserRole.DEACTIVATED))
            .thenReturn(false);

        boolean result = accessEvaluator.isAdmin(1L);

        assertFalse(result);
    }

    // isAdmin(clientId, supplierId)
    @Test
    void isAdmin2_WhenIsAdmin_ReturnsTrue() {
        authenticate("a@test.com");

        when(userAccessRepository
            .existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRole(
                "a@test.com", relationship.getId(), UserRole.ADMIN))
            .thenReturn(true);

        boolean result = accessEvaluator.isAdmin(client1.getClientId(), relationship.getSupplierId());
        assertTrue(result);
    }

    @Test
    void isAdmin2_WhenIsNotAdmin_ReturnsFalse() {
        authenticate("a@test.com");

        when(userAccessRepository
            .existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRole(
                "a@test.com", relationship.getId(), UserRole.ADMIN))
            .thenReturn(false);

        boolean result = accessEvaluator.isAdmin(client1.getClientId(), relationship.getSupplierId());
        assertFalse(result);
    }

    @Test
    void isAdmin2_WhenClientIdNull_ReturnsFalse() {
        boolean result = accessEvaluator.isAdmin(null, relationship.getSupplierId());
        assertFalse(result);
    }

    @Test
    void isAdmin2_WhenSupplierIdNull_ReturnsFalse() {
        boolean result = accessEvaluator.isAdmin(client1.getClientId(), null);
        assertFalse(result);
    }

    @Test
    void isAdmin2_WhenClientSupplierDoesNotExist_ThrowsIllegalArgumentException() {
        authenticate("a@test.com");

        when(clientSupplierRepository
            .findByClient_ClientIdAndSupplierId(
            "NOT A CLIENT", relationship.getSupplierId()))
            .thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> {
            accessEvaluator.isAdmin("NOT A CLIENT", relationship.getSupplierId());
        });
    }

    @Test
    void isAdmin2_WhenNotAuthenticated_ReturnsFalse() {
        boolean result = accessEvaluator.isAdmin(client1.getClientId(), relationship.getSupplierId());
        assertFalse(result);
    }

    // *** isActive tests ***

    // isActive(clientSupplierId)
    @Test
    void isActive1_WhenIsActive_ReturnsTrue() {
        authenticate("a@test.com");

        when(userAccessRepository
            .existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRoleNot(
                "a@test.com", 1L, UserRole.DEACTIVATED))
            .thenReturn(true);

        boolean result = accessEvaluator.isActive(1L);
        assertTrue(result);
    }

    @Test
    void isActive1_WhenIsInactive_ReturnsFalse() {
        authenticate("a@test.com");

        when(userAccessRepository
            .existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRoleNot(
                "a@test.com", 1L, UserRole.DEACTIVATED))
            .thenReturn(false);

        boolean result = accessEvaluator.isActive(1L);
        assertFalse(result);
    }

    @Test
    void isActive1_WhenNotAuthenticated_ReturnsFalse() {
        boolean result = accessEvaluator.isActive(1L);
        assertFalse(result);
    }

    @Test
    void isActive1_WhenClientSupplierIdIsNull_ReturnsFalse() {
        authenticate("a@test.com");
        boolean result = accessEvaluator.isActive(null);
        assertFalse(result);
    }

    @Test
    void isActive1_WhenGlobalDeactivated_ReturnsFalse() {
        authenticate("deactivated@test.com");

        when(userAccountRepository.findGlobalRoleByUserEmail("deactivated@test.com"))
            .thenReturn(Optional.of(GlobalRole.DEACTIVATED));

        boolean result = accessEvaluator.isActive(1L);

        assertFalse(result);
    }

    @Test
    void isActive1_WhenNoRelationshipAccess_ReturnsFalse() {
        authenticate("a@test.com");

        when(userAccessRepository.existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRoleNot(
            "a@test.com", 1L, UserRole.DEACTIVATED))
            .thenReturn(false);

        boolean result = accessEvaluator.isActive(1L);

        assertFalse(result);
    }

    // isActive(clientId, supplierId)

    @Test
    void isActive2_WhenIsActive_ReturnsTrue() {
        authenticate("a@test.com");

        when(userAccessRepository
            .existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRoleNot(
                "a@test.com", 1L, UserRole.DEACTIVATED))
            .thenReturn(true);

        boolean result = accessEvaluator.isActive(client1.getClientId(), relationship.getSupplierId());
        assertTrue(result);
    }

    @Test
    void isActive1_WhenDeactivatedForOneRelationship_OtherRelationshipStillWorks() {
        authenticate("a@test.com");

        when(userAccessRepository.existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRoleNot(
            "a@test.com", 1L, UserRole.DEACTIVATED))
            .thenReturn(false);
        when(userAccessRepository.existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRoleNot(
            "a@test.com", 2L, UserRole.DEACTIVATED))
            .thenReturn(true);

        assertFalse(accessEvaluator.isActive(1L));
        assertTrue(accessEvaluator.isActive(2L));
    }

    @Test
    void isActive2_WhenClientSupplierDoesNotExist_ThrowsIllegalArgumentException() {
        authenticate("a@test.com");

        when(clientSupplierRepository
            .findByClient_ClientIdAndSupplierId(
                "NOT A CLIENT", relationship.getSupplierId()))
            .thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> {
            accessEvaluator.isActive("NOT A CLIENT", relationship.getSupplierId());
        });
    }

    @Test
    void isActive2_WhenClientIdNull_ReturnsFalse() {
        boolean result = accessEvaluator.isActive(null, relationship.getSupplierId());
        assertFalse(result);
    }

    @Test
    void isActive2_WhenSupplierIdNull_ReturnsFalse() {
        boolean result = accessEvaluator.isActive(client1.getClientId(), null);
        assertFalse(result);
    }
}
