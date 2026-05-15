package com.exiger.supplierportal.dto.group;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.time.Instant;
import java.util.List;

public class GroupDto {

    @Data
    public static class CreateGroupRequest {
        @NotBlank(message = "name is required")
        private String name;
        private String description;
        private List<String> memberEmails;
    }

    @Data
    public static class AddMembersRequest {
        @NotEmpty(message = "userEmails must not be empty")
        private List<String> userEmails;
        private List<Long> groupIds;
    }

    @Data
    public static class RemoveMembersRequest {
        @NotEmpty(message = "userEmails must not be empty")
        private List<String> userEmails;
    }

    @Data
    public static class UpdateGroupRequest {
        private String name;
        private String description;
    }

    @Data
    public static class GroupSummaryResponse {
        private Long id;
        private String name;
        private String description;
        private int memberCount;
        private Instant createdAt;
        private Instant updatedAt;
    }

    @Data
    public static class GroupDetailResponse {
        private Long id;
        private String name;
        private String description;
        private List<MemberResponse> members;
        private Instant createdAt;
        private Instant updatedAt;
    }

    @Data
    public static class MemberResponse {
        private String userEmail;
        private Instant joinedAt;
    }
}