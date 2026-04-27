package com.exiger.supplierportal.security;

import com.exiger.supplierportal.enums.GlobalRole;
import com.exiger.supplierportal.enums.UserRole;
import com.exiger.supplierportal.repository.UserAccessRepository;
import com.exiger.supplierportal.repository.UserAccountRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DeactivatedAccountEvaluatorTest {

    @Mock
    private UserAccountRepository userAccountRepository;

    @Mock
    private UserAccessRepository userAccessRepository;

    @InjectMocks
    private DeactivatedAccountEvaluator deactivatedAccountEvaluator;

    @Test
    void isDeactivated_WhenGlobalRoleIsDeactivated_ReturnsTrue() {
        when(userAccountRepository.existsByUserEmailAndGlobalRole("deactivated@test.com", GlobalRole.DEACTIVATED))
            .thenReturn(true);

        boolean result = deactivatedAccountEvaluator.isDeactivated("deactivated@test.com");

        assertTrue(result);
        verify(userAccountRepository).existsByUserEmailAndGlobalRole("deactivated@test.com", GlobalRole.DEACTIVATED);
    }

    @Test
    void isDeactivated_WhenOnlyRelationshipIsDeactivated_ReturnsFalse() {
        when(userAccountRepository.existsByUserEmailAndGlobalRole("scoped@test.com", GlobalRole.DEACTIVATED))
            .thenReturn(false);

        boolean result = deactivatedAccountEvaluator.isDeactivated("scoped@test.com");

        assertFalse(result);
        verify(userAccountRepository).existsByUserEmailAndGlobalRole("scoped@test.com", GlobalRole.DEACTIVATED);
    }

    @Test
    void isRelationshipDeactivated_WhenRelationshipRoleIsDeactivated_ReturnsTrue() {
        when(userAccessRepository.existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRole(
            "scoped@test.com", 42L, UserRole.DEACTIVATED))
            .thenReturn(true);

        boolean result = deactivatedAccountEvaluator.isRelationshipDeactivated("scoped@test.com", 42L);

        assertTrue(result);
    }

    @Test
    void isRelationshipDeactivated_WhenRelationshipRoleIsActive_ReturnsFalse() {
        when(userAccessRepository.existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRole(
            "active@test.com", 42L, UserRole.DEACTIVATED))
            .thenReturn(false);

        boolean result = deactivatedAccountEvaluator.isRelationshipDeactivated("active@test.com", 42L);

        assertFalse(result);
    }
}
