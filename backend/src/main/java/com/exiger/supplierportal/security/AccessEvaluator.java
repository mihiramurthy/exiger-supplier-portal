package com.exiger.supplierportal.security;

import com.exiger.supplierportal.enums.GlobalRole;
import lombok.RequiredArgsConstructor;
import com.exiger.supplierportal.enums.UserRole;
import com.exiger.supplierportal.repository.UserAccessRepository;
import com.exiger.supplierportal.repository.ClientSupplierRepository;
import com.exiger.supplierportal.repository.UserAccountRepository;
import com.exiger.supplierportal.util.AuthenticationUtils;
import com.exiger.supplierportal.model.ClientSupplier;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * Evaluator for checking relationship-based access control
 */
@Component("accessEvaluator")
@RequiredArgsConstructor
public class AccessEvaluator {
    
    private final UserAccessRepository userAccessRepository;
    private final ClientSupplierRepository clientSupplierRepository;
    private final UserAccountRepository userAccountRepository;

    private GlobalRole getGlobalRole(String userEmail) {
        return userAccountRepository.findGlobalRoleByUserEmail(userEmail).orElse(null);
    }
    
    /**
     * Checks if user has ADMIN role for a specific supplier-client relationship
     * 
     * @param clientSupplierId The id used to identify the supplier-client relationship
     * @return boolean true if user has ADMIN role;
     *         boolean false if user does not have ADMIN role, or the user's email or clientSupplierId does not exist
     */
    public boolean isAdmin(Long clientSupplierId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || clientSupplierId == null) {
            return false;
        }

        String userEmail = AuthenticationUtils.getUserEmail(authentication);
        GlobalRole globalRole = getGlobalRole(userEmail);

        if (globalRole == GlobalRole.DEACTIVATED) {
            return false;
        }

        if (globalRole == GlobalRole.GLOBAL_ADMIN) {
            return userAccessRepository.existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRoleNot(
                userEmail,
                clientSupplierId,
                UserRole.DEACTIVATED
            );
        }
        
        return userAccessRepository.existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRole(
            userEmail,
            clientSupplierId,
            UserRole.ADMIN
        );
    }

    /**
     * Checks if user has an active role (ADMIN or BASE) for a specific supplier-client relationship
     * 
     * @param clientSupplierId The id used to identify the supplier-client relationship
     * @return boolean true if user has an active role (ADMIN or BASE);
     *         boolean false if user does not have active role, or the user's email or clientSupplierId does not exist
     */
    public boolean isActive(Long clientSupplierId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || clientSupplierId == null) {
            return false;
        }

        String userEmail = AuthenticationUtils.getUserEmail(authentication);
        GlobalRole globalRole = getGlobalRole(userEmail);

        if (globalRole == GlobalRole.DEACTIVATED) {
            return false;
        }

        return userAccessRepository.existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRoleNot(
            userEmail,
            clientSupplierId,
            UserRole.DEACTIVATED
        );
    }
    
    /**
     * Checks if user has ADMIN role for a specific supplier-client relationship
     * Looks up the clientSupplierId from clientId and supplierId
     * 
     * @param clientId The id of the client
     * @param supplierId The id of the supplier
     * @return boolean true if user has ADMIN role;
     *         boolean false if user does not have active role, or the user's email, clientId, supplierId, or relationship does not exist
     */
    public boolean isAdmin(String clientId, String supplierId) {
        if (clientId == null || supplierId == null) {
            return false;
        }
        
        // Look up the clientSupplierId from clientId and supplierId
        ClientSupplier clientSupplier = clientSupplierRepository
            .findByClient_ClientIdAndSupplierId(clientId, supplierId)
            .orElseThrow(() -> new IllegalArgumentException("Client-supplier relationship not found with clientId: " + clientId + " and supplierId: " + supplierId));
        
        return isAdmin(clientSupplier.getId());
    }

    /**
     * Checks if user has active role (ADMIN or BASE) for a specific supplier-client relationship
     * Looks up the clientSupplierId from clientId and supplierId
     * 
     * @param clientId The id of the client
     * @param supplierId The id of the supplier
     * @return boolean true if user has active role;
     *         boolean false if user does not have active role, or the user's email, clientId, supplierId, or relationship does not exist
     */
    public boolean isActive(String clientId, String supplierId) {
        if (clientId == null || supplierId == null) {
            return false;
        }
        
        // Look up the clientSupplierId from clientId and supplierId
        ClientSupplier clientSupplier = clientSupplierRepository
            .findByClient_ClientIdAndSupplierId(clientId, supplierId)
            .orElseThrow(() -> new IllegalArgumentException("Client-supplier relationship not found with clientId: " + clientId + " and supplierId: " + supplierId));
        
        return isActive(clientSupplier.getId());
    }
}
