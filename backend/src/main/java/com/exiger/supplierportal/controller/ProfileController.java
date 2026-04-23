package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.clientsupplier.response.UserAccountResponse;
import com.exiger.supplierportal.service.UserAccountService;
import com.exiger.supplierportal.util.AuthenticationUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for the authenticated user to view and update their own profile.
 */
@Tag(name = "Profile", description = "Operations for the authenticated user's own profile")
@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final UserAccountService userAccountService;

    @Operation(summary = "Get the authenticated user's profile")
    @GetMapping
    public ResponseEntity<UserAccountResponse> getProfile(Authentication authentication) {
        String email = AuthenticationUtils.getUserEmail(authentication);
        try {
            return ResponseEntity.ok(userAccountService.getProfile(email));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @Operation(summary = "Update the authenticated user's first and/or last name")
    @PatchMapping
    public ResponseEntity<UserAccountResponse> updateProfile(
            Authentication authentication,
            @RequestBody UpdateProfileRequest request) {
        String email = AuthenticationUtils.getUserEmail(authentication);
        try {
            UserAccountResponse updated = userAccountService.updateProfile(
                    email, request.getFirstName(), request.getLastName(), request.getUsername());
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @Data
    public static class UpdateProfileRequest {
        private String firstName;
        private String lastName;
        private String username;
    }
}
