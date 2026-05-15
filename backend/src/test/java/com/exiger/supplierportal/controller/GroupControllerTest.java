package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.group.GroupDto.AddMembersRequest;
import com.exiger.supplierportal.dto.group.GroupDto.CreateGroupRequest;
import com.exiger.supplierportal.dto.group.GroupDto.GroupDetailResponse;
import com.exiger.supplierportal.dto.group.GroupDto.GroupSummaryResponse;
import com.exiger.supplierportal.dto.group.GroupDto.MemberResponse;
import com.exiger.supplierportal.dto.group.GroupDto.RemoveMembersRequest;
import com.exiger.supplierportal.dto.group.GroupDto.UpdateGroupRequest;
import com.exiger.supplierportal.exception.AccessDeniedException;
import com.exiger.supplierportal.service.GroupService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.time.Instant;
import java.util.List;

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc(addFilters = false)
@ActiveProfiles("test")
class GroupControllerTest {

    private static final String USER_EMAIL = "admin@example.com";
    private static final Instant CREATED_AT = Instant.parse("2026-05-01T10:15:30Z");
    private static final Instant UPDATED_AT = Instant.parse("2026-05-02T11:20:35Z");
    private static final Instant JOINED_AT = Instant.parse("2026-05-03T09:00:00Z");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private GroupService groupService;

    private RequestPostProcessor mockAuthentication(String userEmail) {
        return request -> {
            Authentication authentication = mock(Authentication.class);
            OidcUser oidcUser = mock(OidcUser.class);
            when(authentication.getPrincipal()).thenReturn(oidcUser);
            when(oidcUser.getAttribute("preferred_username")).thenReturn(userEmail);
            request.setUserPrincipal(authentication);
            return request;
        };
    }

    @Test
    void getAllGroups_ShouldReturnGroupSummaries() throws Exception {
        when(groupService.getAllGroups()).thenReturn(List.of(
                buildSummaryResponse(1L, "Engineering", "Platform team", 4),
                buildSummaryResponse(2L, "HR", "People operations", 2)
        ));

        mockMvc.perform(get("/api/groups"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].name").value("Engineering"))
                .andExpect(jsonPath("$[0].description").value("Platform team"))
                .andExpect(jsonPath("$[0].memberCount").value(4))
                .andExpect(jsonPath("$[0].createdAt").exists())
                .andExpect(jsonPath("$[0].updatedAt").exists())
                .andExpect(jsonPath("$[1].name").value("HR"));
    }

    @Test
    void getAllGroupsWithMembers_ShouldReturnDetailedGroups() throws Exception {
        when(groupService.getAllGroupsWithMembers()).thenReturn(List.of(
                buildDetailResponse(1L, "Engineering", "Platform team", List.of(
                        buildMember("lead@example.com"),
                        buildMember("dev@example.com")
                ))
        ));

        mockMvc.perform(get("/api/groups/detailed"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].name").value("Engineering"))
                .andExpect(jsonPath("$[0].members.length()").value(2))
                .andExpect(jsonPath("$[0].members[0].userEmail").value("lead@example.com"))
                .andExpect(jsonPath("$[0].members[0].joinedAt").exists());
    }

    @Test
    void getGroupById_ShouldReturnRequestedGroup() throws Exception {
        when(groupService.getGroupById(1L)).thenReturn(buildDetailResponse(
                1L,
                "Engineering",
                "Platform team",
                List.of(buildMember("dev@example.com"))
        ));

        mockMvc.perform(get("/api/groups/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Engineering"))
                .andExpect(jsonPath("$.members[0].userEmail").value("dev@example.com"));
    }

    @Test
    void getMyGroups_ShouldUseAuthenticatedUserEmail() throws Exception {
        when(groupService.getGroupsForUser(USER_EMAIL)).thenReturn(List.of(
                buildSummaryResponse(1L, "Engineering", "Platform team", 4)
        ));

        mockMvc.perform(get("/api/groups/my-groups")
                        .with(mockAuthentication(USER_EMAIL)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].name").value("Engineering"));

        verify(groupService).getGroupsForUser(USER_EMAIL);
    }

    @Test
    void createGroup_WithValidRequest_ShouldReturnCreatedGroup() throws Exception {
        CreateGroupRequest request = new CreateGroupRequest();
        request.setName("Engineering");
        request.setDescription("Platform team");
        request.setMemberEmails(List.of("lead@example.com", "dev@example.com"));

        when(groupService.createGroup(eq(USER_EMAIL), any(CreateGroupRequest.class))).thenReturn(
                buildDetailResponse(1L, "Engineering", "Platform team", List.of(
                        buildMember("lead@example.com"),
                        buildMember("dev@example.com")
                ))
        );

        mockMvc.perform(post("/api/groups")
                        .with(mockAuthentication(USER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Engineering"))
                .andExpect(jsonPath("$.members.length()").value(2));

        verify(groupService).createGroup(eq(USER_EMAIL), any(CreateGroupRequest.class));
    }

    @Test
    void createGroup_WithBlankName_ShouldReturnBadRequest() throws Exception {
        CreateGroupRequest request = new CreateGroupRequest();
        request.setName(" ");
        request.setDescription("Platform team");

        mockMvc.perform(post("/api/groups")
                        .with(mockAuthentication(USER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Validation failed"));
    }

    @Test
    void addMembers_WithValidRequest_ShouldReturnUpdatedGroup() throws Exception {
        AddMembersRequest request = new AddMembersRequest();
        request.setUserEmails(List.of("newhire@example.com"));

        when(groupService.addMembers(eq(USER_EMAIL), eq(1L), any(AddMembersRequest.class))).thenReturn(
                buildDetailResponse(1L, "Engineering", "Platform team", List.of(
                        buildMember("lead@example.com"),
                        buildMember("newhire@example.com")
                ))
        );

        mockMvc.perform(post("/api/groups/1/members")
                        .with(mockAuthentication(USER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.members.length()").value(2))
                .andExpect(jsonPath("$.members[1].userEmail").value("newhire@example.com"));

        verify(groupService).addMembers(eq(USER_EMAIL), eq(1L), any(AddMembersRequest.class));
    }

    @Test
    void addMembers_WithEmptyUserEmails_ShouldReturnBadRequest() throws Exception {
        AddMembersRequest request = new AddMembersRequest();
        request.setUserEmails(List.of());

        mockMvc.perform(post("/api/groups/1/members")
                        .with(mockAuthentication(USER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Validation failed"));
    }

    @Test
    void removeMembers_WithValidRequest_ShouldReturnNoContent() throws Exception {
        RemoveMembersRequest request = new RemoveMembersRequest();
        request.setUserEmails(List.of("dev@example.com"));

        mockMvc.perform(delete("/api/groups/1/members")
                        .with(mockAuthentication(USER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNoContent());

        verify(groupService).removeMembers(eq(USER_EMAIL), eq(1L), any(RemoveMembersRequest.class));
    }

    @Test
    void deleteGroup_ShouldReturnNoContent() throws Exception {
        mockMvc.perform(delete("/api/groups/1")
                        .with(mockAuthentication(USER_EMAIL)))
                .andExpect(status().isNoContent());

        verify(groupService).deleteGroup(USER_EMAIL, 1L);
    }

    @Test
    void updateGroup_WithValidRequest_ShouldReturnUpdatedSummary() throws Exception {
        UpdateGroupRequest request = new UpdateGroupRequest();
        request.setName("Engineering Ops");
        request.setDescription("Operations and platform team");

        when(groupService.updateGroup(eq(USER_EMAIL), eq(1L), any(UpdateGroupRequest.class))).thenReturn(
                buildSummaryResponse(1L, "Engineering Ops", "Operations and platform team", 5)
        );

        mockMvc.perform(patch("/api/groups/1")
                        .with(mockAuthentication(USER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Engineering Ops"))
                .andExpect(jsonPath("$.description").value("Operations and platform team"))
                .andExpect(jsonPath("$.memberCount").value(5));

        verify(groupService).updateGroup(eq(USER_EMAIL), eq(1L), any(UpdateGroupRequest.class));
    }

    @Test
    void updateGroup_WhenUserIsNotAdmin_ShouldReturnForbidden() throws Exception {
        UpdateGroupRequest request = new UpdateGroupRequest();
        request.setName("Engineering Ops");

        when(groupService.updateGroup(eq(USER_EMAIL), eq(1L), any(UpdateGroupRequest.class)))
                .thenThrow(new AccessDeniedException("Only admins can perform this action"));

        mockMvc.perform(patch("/api/groups/1")
                        .with(mockAuthentication(USER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value(containsString("Only admins can perform this action")));
    }

    @Test
    void createGroup_WithMalformedJson_ShouldReturnBadRequest() throws Exception {
        mockMvc.perform(post("/api/groups")
                        .with(mockAuthentication(USER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{ invalid json }"))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(containsString("Malformed JSON request")));
    }

    private GroupSummaryResponse buildSummaryResponse(Long id, String name, String description, int memberCount) {
        GroupSummaryResponse response = new GroupSummaryResponse();
        response.setId(id);
        response.setName(name);
        response.setDescription(description);
        response.setMemberCount(memberCount);
        response.setCreatedAt(CREATED_AT);
        response.setUpdatedAt(UPDATED_AT);
        return response;
    }

    private GroupDetailResponse buildDetailResponse(Long id, String name, String description, List<MemberResponse> members) {
        GroupDetailResponse response = new GroupDetailResponse();
        response.setId(id);
        response.setName(name);
        response.setDescription(description);
        response.setMembers(members);
        response.setCreatedAt(CREATED_AT);
        response.setUpdatedAt(UPDATED_AT);
        return response;
    }

    private MemberResponse buildMember(String userEmail) {
        MemberResponse member = new MemberResponse();
        member.setUserEmail(userEmail);
        member.setJoinedAt(JOINED_AT);
        return member;
    }
}
