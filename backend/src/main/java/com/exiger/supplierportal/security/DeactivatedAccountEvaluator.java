package com.exiger.supplierportal.security;

import com.exiger.supplierportal.enums.GlobalRole;
import com.exiger.supplierportal.enums.UserRole;
import com.exiger.supplierportal.repository.UserAccessRepository;
import com.exiger.supplierportal.repository.UserAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/**
 * Central evaluator for determining whether a user should be blocked due to deactivation.
 */
@Component
@RequiredArgsConstructor
public class DeactivatedAccountEvaluator {

    private final UserAccountRepository userAccountRepository;
    private final UserAccessRepository userAccessRepository;

    public boolean isDeactivated(String userEmail) {
        return userAccountRepository.existsByUserEmailAndGlobalRole(userEmail, GlobalRole.DEACTIVATED);
    }

    public boolean isRelationshipDeactivated(String userEmail, Long clientSupplierId) {
        return userAccessRepository.existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRole(
            userEmail,
            clientSupplierId,
            UserRole.DEACTIVATED
        );
    }
}
