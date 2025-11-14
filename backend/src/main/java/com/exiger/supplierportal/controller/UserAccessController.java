package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.clientsupplier.request.UpdateUserRoleRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.UserAccessResponse;
import com.exiger.supplierportal.service.UserAccessService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/user-access")
@RequiredArgsConstructor
public class UserAccessController {

    private final UserAccessService userAccessService;

    /**
     * Update the role for a specific UserAccess record
     */
    @PutMapping("/{id}/permission")
    public ResponseEntity<UserAccessResponse> updateUserRole(
            @PathVariable Long id,
            @RequestBody UpdateUserRoleRequest request
    ) {
        UserAccessResponse updated = userAccessService.updateUserAccessRole(id, request.getUserRole());
        return ResponseEntity.ok(updated);
    }
}
