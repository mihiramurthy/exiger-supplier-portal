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
     * Checks if user has ADMIN role for a specific supplier-client relationship
     * 
     * @param clientSupplierId The id used to identify the supplier-client relationship
     * @return boolean true if user has ADMIN role;
     *         boolean false if user does not have ADMIN role, or the user's email or clientSupplierId does not exist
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