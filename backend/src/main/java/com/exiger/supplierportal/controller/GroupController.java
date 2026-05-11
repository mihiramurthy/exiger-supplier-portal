package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.group.GroupDto.*;
import com.exiger.supplierportal.service.GroupService;
import com.exiger.supplierportal.util.AuthenticationUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Group Management", description = "Operations for managing user groups")
@RestController
@RequestMapping("/api/groups")
@Validated
@RequiredArgsConstructor
public class GroupController {

    private final GroupService groupService;

    @Operation(summary = "Get all groups with member counts")
    @GetMapping
    public ResponseEntity<List<GroupSummaryResponse>> getAllGroups() {
        return ResponseEntity.ok(groupService.getAllGroups());
    }

    @Operation(summary = "Get all groups including all members")
    @GetMapping("/detailed")
    public ResponseEntity<List<GroupDetailResponse>> getAllGroupsWithMembers() {
        return ResponseEntity.ok(groupService.getAllGroupsWithMembers());
    }

    @Operation(summary = "Get a specific group by ID")
    @GetMapping("/{groupId}")
    public ResponseEntity<GroupDetailResponse> getGroupById(
            @Parameter(description = "ID of the group") @PathVariable Long groupId) {
        return ResponseEntity.ok(groupService.getGroupById(groupId));
    }

    @Operation(summary = "Get all groups for the authenticated user")
    @GetMapping("/my-groups")
    public ResponseEntity<List<GroupSummaryResponse>> getMyGroups(Authentication authentication) {
        String userEmail = AuthenticationUtils.getUserEmail(authentication);
        return ResponseEntity.ok(groupService.getGroupsForUser(userEmail));
    }

    @Operation(summary = "Create a new group (admin only)")
    @PostMapping
    public ResponseEntity<GroupDetailResponse> createGroup(
            Authentication authentication,
            @Valid @RequestBody CreateGroupRequest request) {
        String userEmail = AuthenticationUtils.getUserEmail(authentication);
        return ResponseEntity.status(HttpStatus.CREATED).body(groupService.createGroup(userEmail, request));
    }

    @Operation(summary = "Add members to a group (admin only)")
    @PostMapping("/{groupId}/members")
    public ResponseEntity<GroupDetailResponse> addMembers(
            Authentication authentication,
            @Parameter(description = "ID of the group") @PathVariable Long groupId,
            @Valid @RequestBody AddMembersRequest request) {
        String userEmail = AuthenticationUtils.getUserEmail(authentication);
        return ResponseEntity.ok(groupService.addMembers(userEmail, groupId, request));
    }

    @Operation(summary = "Remove members from a group (admin only)")
    @DeleteMapping("/{groupId}/members")
    public ResponseEntity<Void> removeMembers(
            Authentication authentication,
            @Parameter(description = "ID of the group") @PathVariable Long groupId,
            @Valid @RequestBody RemoveMembersRequest request) {
        String userEmail = AuthenticationUtils.getUserEmail(authentication);
        groupService.removeMembers(userEmail, groupId, request);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Delete a group (admin only)")
    @DeleteMapping("/{groupId}")
    public ResponseEntity<Void> deleteGroup(
            Authentication authentication,
            @Parameter(description = "ID of the group") @PathVariable Long groupId) {
        String userEmail = AuthenticationUtils.getUserEmail(authentication);
        groupService.deleteGroup(userEmail, groupId);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Update group name or description (admin only)")
    @PatchMapping("/{groupId}")
    public ResponseEntity<GroupSummaryResponse> updateGroup(
            Authentication authentication,
            @Parameter(description = "ID of the group") @PathVariable Long groupId,
            @Valid @RequestBody UpdateGroupRequest request) {
        String userEmail = AuthenticationUtils.getUserEmail(authentication);
        return ResponseEntity.ok(groupService.updateGroup(userEmail, groupId, request));
    }
}