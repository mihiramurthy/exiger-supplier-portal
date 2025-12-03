package com.exiger.supplierportal.security;

import com.exiger.supplierportal.enums.UserRole;
import com.exiger.supplierportal.repository.ClientSupplierRepository;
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

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class AccessEvaluatorTest {
    @InjectMocks
    private AccessEvaluator accessEvaluator;

    @Mock
    private UserAccessRepository userAccessRepository;

    @Mock
    private ClientSupplierRepository clientSupplierRepository;


    private void authenticate(String userEmail) {
        OidcUser oidcUser = mock(OidcUser.class);
        when(oidcUser.getAttribute("preferred_username")).thenReturn(userEmail);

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
    }

    @Test
    void isAdmin_WhenIsAdmin_ReturnsTrue() {
        authenticate("a@test.com");

        when(userAccessRepository
            .existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRole(
                "a@test.com", 1L, UserRole.ADMIN))
            .thenReturn(true);

        boolean result = accessEvaluator.isAdmin(1L);

        assertTrue(result);
    }

    @Test
    void isAdmin_WhenIsNotAdmin_ReturnsFalse() {
        authenticate("a@test.com");

        when(userAccessRepository
            .existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRole(
                "a@test.com", 1L, UserRole.ADMIN))
            .thenReturn(false);

        boolean result = accessEvaluator.isAdmin(1L);

        assertFalse(result);
    }

    @Test
    void isAdmin_WhenNotAuthenticated_ReturnsFalse() {
        boolean result = accessEvaluator.isAdmin(1L);

        assertFalse(result);
    }


}
