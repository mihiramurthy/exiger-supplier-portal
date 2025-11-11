package com.exiger.supplierportal.security;

import lombok.RequiredArgsConstructor;
import com.exiger.supplierportal.enums.UserRole;
import com.exiger.supplierportal.repository.UserAccessRepository;
import com.exiger.supplierportal.util.AuthenticationUtils;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * Evaluator for checking relationship-based access control
 */
@Component("accessEvaluator")
@RequiredArgsConstructor
public class AccessEvaluator {
    
    private final UserAccessRepository userAccessRepository;
    
    /**
     * Check if user has ADMIN role for a relationship
     */
    public boolean isAdmin(Long clientSupplierId) {
        String userEmail = AuthenticationUtils.getUserEmail(SecurityContextHolder.getContext().getAuthentication());
        
        if (userEmail == null || clientSupplierId == null) {
            return false;
        }
        
        return userAccessRepository.existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRole(
            userEmail,
            clientSupplierId,
            UserRole.ADMIN
        );
    }
}