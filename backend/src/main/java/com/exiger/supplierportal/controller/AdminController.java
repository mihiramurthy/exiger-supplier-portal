package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.clientsupplier.request.AdminUserRequest;
import com.exiger.supplierportal.dto.clientsupplier.request.InviteRequest;
import com.exiger.supplierportal.dto.clientsupplier.request.UpdateUserRoleRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.AdminUserResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.InviteResponse;
import com.exiger.supplierportal.dto.clientsupplier.request.AdminInviteRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.AdminInviteResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ApiErrorResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.UserAccessResponse;
import com.exiger.supplierportal.exception.AccessDeniedException;
import com.exiger.supplierportal.exception.RelationshipNotFoundException;
import com.exiger.supplierportal.security.AccessEvaluator;
import com.exiger.supplierportal.exception.InvalidApiTokenException;
import com.exiger.supplierportal.model.UserAccess;
import com.exiger.supplierportal.repository.UserAccessRepository;
import com.exiger.supplierportal.service.AdminService;
import com.exiger.supplierportal.service.InviteService;
import com.exiger.supplierportal.service.UserAccessService;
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
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Controller for handling admin-level operations like inviting suppliers and retrieving user access information
 */
@Tag(name = "Admin Management", description = "Controller for handling admin-level operations like inviting suppliers and retrieving user access information")
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {
    private final InviteService inviteService;
    private final AdminService adminService;
    private final ApiTokenValidator apiTokenValidator;
    private final AccessEvaluator accessEvaluator;
    private final UserAccessService userAccessService;
    private final UserAccessRepository userAccessRepository;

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
               schema = @Schema(implementation = ApiErrorResponse.class))),
        @ApiResponse(
            responseCode = "403",
            description = "Access denied (not an admin)",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @PostMapping("/invite")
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
        // boolean adminResponse = adminService.createAdminInvite(inviteResponse);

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

    /**
     *
     * @param request Contains clientSupplierId
     * @param pageable Pageable object to implement pagination in response
     * @param authHeader The Authorization header containing API token (Bearer format)
     * @throws InvalidApiTokenException if API token validation fails
     * @throws AccessDeniedException if user does not have admin access
     * @throws RelationshipNotFoundException if clientSupplierId does not exist in the ClientSupplier table
     * @return Paginated list of AdminUserResponse objects
     */
    @Operation(
        summary = "Get users belonging to client-supplier relationship",
        description = "Retrieves the necessary information to populate the admin panel users table for a specific client-supplier dashboard. Combines UserAccess information with UserAccount information."
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Users retrieved successfully"),
        @ApiResponse(
            responseCode = "401",
            description = "Invalid or missing API token",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class))),
        @ApiResponse(
            responseCode = "400",
            description = "Invalid request data",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class))),
        @ApiResponse(
            responseCode = "404",
            description = "Relationship not found",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class))),
        @ApiResponse(
            responseCode = "403",
            description = "Access denied (not an admin)",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @GetMapping("/users")
    public ResponseEntity<Page<AdminUserResponse>> getAdminUsers(
        @Valid @RequestBody AdminUserRequest request,
        @PageableDefault(size = 10, sort = "userEmail", direction = Sort.Direction.ASC)
        Pageable pageable,
        @Parameter(description = "Bearer token for API authentication", example = "Bearer your-api-token")
        @RequestHeader(value = "Authorization", required = false) String authHeader) {

        // Validate API token
        if (authHeader == null) {
            throw new InvalidApiTokenException("Missing Authorization header");
        }
        apiTokenValidator.validateApiToken(authHeader);

        // Validate that the user has ADMIN role for the client-supplier relationship
        if (!accessEvaluator.isAdmin(request.getClientSupplierId())) {
            throw new AccessDeniedException("User does not have admin access for this client-supplier relationship");
        }

        // retrieve Page of AdminUserResponse
        Page<AdminUserResponse> users = adminService.getAdminUsers(request, pageable);
        return ResponseEntity.status(HttpStatus.OK).body(users);
    }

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
    @Operation(
        summary = "Update user access and account information",
        description = "Updates UserAccess and UserAccount attributes. Only admin users can call this endpoint. All fields are optional - only provided fields will be updated."
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "User access and account updated successfully"),
        @ApiResponse(
            responseCode = "400",
            description = "Invalid request data or UserAccess not found",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class))),
        @ApiResponse(
            responseCode = "403",
            description = "Access denied (not an admin)",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class))),
        @ApiResponse(
            responseCode = "404",
            description = "Relationship not found",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @PatchMapping("/user-access/{id}")
    public ResponseEntity<UserAccessResponse> updateUserAccessAndAccount(
            @PathVariable Long id,
            @RequestBody UpdateUserRoleRequest request,
            @Parameter(description = "Bearer token for API authentication", example = "Bearer your-api-token")
            @RequestHeader(value = "Authorization", required = false) String authHeader
    ) {

        // Validate API token
        if (authHeader == null) {
            throw new InvalidApiTokenException("Missing Authorization header");
        }
        apiTokenValidator.validateApiToken(authHeader);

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
