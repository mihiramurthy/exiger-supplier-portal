package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.clientsupplier.request.UpdateUserRoleRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.UserAccessResponse;
import com.exiger.supplierportal.exception.AccessDeniedException;
import com.exiger.supplierportal.model.UserAccess;
import com.exiger.supplierportal.repository.UserAccessRepository;
import com.exiger.supplierportal.security.AccessEvaluator;
import com.exiger.supplierportal.service.UserAccessService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/user-access")
@RequiredArgsConstructor
public class UserAccessController {

    private final UserAccessService userAccessService;
    private final AccessEvaluator accessEvaluator;
    private final UserAccessRepository userAccessRepository;

    /**
     * All-encompassing endpoint to edit user access and account information in an admin panel.
     * Only admin users can call this endpoint.
     * Accepts all attributes in UserAccess and UserAccount (all optional).
     * Edits only the attributes that are passed.
     * Updates dateUpdated automatically via @UpdateTimestamp every time this is called.
     * 
     * @param id ID of UserAccess record to update
     * @param request UpdateUserRoleRequest with optional fields to update
     * @return updated UserAccessResponse
     * @throws AccessDeniedException if caller is not an admin for the relationship
     */
    @PatchMapping("/{id}")
    public ResponseEntity<UserAccessResponse> updateUserAccessAndAccount(
            @PathVariable Long id,
            @RequestBody UpdateUserRoleRequest request
    ) {
        // Find the UserAccess to get the clientSupplierId for admin check
        UserAccess access = userAccessRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("UserAccess not found with id: " + id));

        // Check if caller is admin for this relationship
        Long clientSupplierId = access.getClientSupplier().getId();
        if (!accessEvaluator.isAdmin(clientSupplierId)) {
            throw new AccessDeniedException("Only admin users can update user access and account information");
        }

        // Perform the update
        UserAccessResponse updated = userAccessService.updateUserAccessAndAccount(id, request);
        return ResponseEntity.ok(updated);
    }
}
