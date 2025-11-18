package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.clientsupplier.request.InviteRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.InviteResponse;
import com.exiger.supplierportal.dto.clientsupplier.request.AdminInviteRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.AdminInviteResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ApiErrorResponse;
import com.exiger.supplierportal.exception.AccessDeniedException;
import com.exiger.supplierportal.security.AccessEvaluator;
import com.exiger.supplierportal.exception.InvalidApiTokenException;
import com.exiger.supplierportal.service.InviteService;
import com.exiger.supplierportal.service.AdminInviteService;
import com.exiger.supplierportal.config.ApiTokenValidator;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Admin controller for handling supplier invitations via POST /api/admin/invite
 * Validates external API token and admin status and returns 200 if Exiger API properly hit and email sent.
 */
@Tag(name = "Invite Management", description = "Operations for admin to invite suppliers to register for the dashboard")
@RestController
@RequestMapping("/api/admin/invite")
@RequiredArgsConstructor
public class AdminInviteController {
    private final InviteService inviteService;
    private final AdminInviteService adminInviteService;
    private final ApiTokenValidator apiTokenValidator;
    private final AccessEvaluator accessEvaluator;

   /**
    * Creates a new supplier invite from admin dashboard.
    *
    * @param request    The invite request containing clientId, supplierId, inviteeEmail, inviterEmail, and invitee's userRole
    * @param authHeader The Authorization header containing API token (Bearer format)
    * @return ResponseEntity with registration URL and expiration
    * @throws InvalidApiTokenException if API token validation fails
    * @throws AccessDeniedException if user does not have admin access
    * @throws IllegalArgumentException if Exiger API call fails
    */
   @Operation(
       summary = "Create a one-time, temporary invite link for a supplier through admin dashboard",
       description = "Generates unique token and adds row to Registration entity. Requires valid API token in Authorization header."
   )
   @ApiResponses(value = {
       @ApiResponse(responseCode = "200", description = "Invite link created successfully and email properly sent via Exiger API"),
       @ApiResponse(
           responseCode = "401",
           description = "Invalid or missing API token",
           content = @Content(mediaType = "application/json",
               schema = @Schema(implementation = ApiErrorResponse.class))),
       @ApiResponse(
           responseCode = "400",
           description = "Invalid request data",
           content = @Content(mediaType = "application/json",
               schema = @Schema(implementation = ApiErrorResponse.class)))
   })
   @PostMapping
   public ResponseEntity<AdminInviteResponse> createInvite(
           @Valid @RequestBody AdminInviteRequest request,
           @Parameter(description = "Bearer token for API authentication", example = "Bearer your-api-token")
           @RequestHeader(value = "Authorization", required = false) String authHeader) {

        // Validate API token
        if (authHeader == null) {
            throw new InvalidApiTokenException("Missing Authorization header");
        }
        apiTokenValidator.validateApiToken(authHeader);

        // Validate that the user has ADMIN role for the client-supplier relationship
        if (!accessEvaluator.isAdmin(request.getClientId(), request.getSupplierId())) {
            throw new AccessDeniedException("User does not have admin access for this client-supplier relationship");
        }


        // Create invite request for invite service
        InviteRequest inviteRequest = new InviteRequest();
        inviteRequest.setClientId(request.getClientId());
        inviteRequest.setSupplierId(request.getSupplierId());
        inviteRequest.setSupplierEmail(request.getInviteeEmail());
        inviteRequest.setUserRole(request.getUserRole());

        // Generates invitation token, same as normal invite
        InviteResponse inviteResponse = inviteService.createInvite(inviteRequest);


        // TEMPORARY JUST RETURN TOKEN TO FRONTEND
        // Also TODO: add more fields to this request object for createAdminInvite, needs supplierId maybe more?

        // Hit Exiger API to send email, will return true if successful
        // boolean adminResponse = adminInviteService.createAdminInvite(inviteResponse);
        
        // If Exiger API call failed, throw exception
        // if (!adminResponse) {
        //     throw new IllegalArgumentException("Failed to send invitation email via Exiger API");
        // }

        AdminInviteResponse adminInviteResponse = new AdminInviteResponse();
        adminInviteResponse.setRegistrationUrl(inviteResponse.getRegistrationUrl());
        adminInviteResponse.setExpiresAt(inviteResponse.getExpiresAt());
        adminInviteResponse.setInviteeEmail(request.getInviteeEmail());
        adminInviteResponse.setInviterEmail(request.getInviterEmail());


        // Return status code 200 OK if both services succeeded
        return ResponseEntity.status(HttpStatus.OK).body(adminInviteResponse);
   }
    
}
