package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.group.GroupDto.*;
import com.exiger.supplierportal.exception.AccessDeniedException;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;

@Service
@RequiredArgsConstructor
public class GroupService {

    private final JdbcTemplate jdbc;

    public List<GroupSummaryResponse> getAllGroups() {
        return jdbc.query("""
                SELECT g.id, g.name, g.description, g.created_at, g.updated_at,
                       COUNT(m.id) AS member_count
                FROM user_group g
                LEFT JOIN user_group_member m ON m.group_id = g.id
                GROUP BY g.id
                ORDER BY g.name
                """, (rs, i) -> {
            GroupSummaryResponse r = new GroupSummaryResponse();
            r.setId(rs.getLong("id"));
            r.setName(rs.getString("name"));
            r.setDescription(rs.getString("description"));
            r.setMemberCount(rs.getInt("member_count"));
            r.setCreatedAt(rs.getTimestamp("created_at").toInstant());
            r.setUpdatedAt(rs.getTimestamp("updated_at").toInstant());
            return r;
        });
    }

    public List<GroupDetailResponse> getAllGroupsWithMembers() {
        List<GroupDetailResponse> groups = jdbc.query("""
                SELECT id, name, description, created_at, updated_at FROM user_group ORDER BY name
                """, (rs, i) -> toDetail(rs));
        groups.forEach(g -> g.setMembers(fetchMembers(g.getId())));
        return groups;
    }

    public GroupDetailResponse getGroupById(Long groupId) {
        GroupDetailResponse group = jdbc.queryForObject("""
                SELECT id, name, description, created_at, updated_at
                FROM user_group WHERE id = ?
                """, (rs, i) -> toDetail(rs), groupId);
        if (group != null) group.setMembers(fetchMembers(groupId));
        return group;
    }

    public List<GroupSummaryResponse> getGroupsForUser(String userEmail) {
        return jdbc.query("""
                SELECT g.id, g.name, g.description, g.created_at, g.updated_at,
                       COUNT(m2.id) AS member_count
                FROM user_group g
                JOIN user_group_member m ON m.group_id = g.id AND m.user_email = ?
                LEFT JOIN user_group_member m2 ON m2.group_id = g.id
                GROUP BY g.id
                ORDER BY g.name
                """, (rs, i) -> {
            GroupSummaryResponse r = new GroupSummaryResponse();
            r.setId(rs.getLong("id"));
            r.setName(rs.getString("name"));
            r.setDescription(rs.getString("description"));
            r.setMemberCount(rs.getInt("member_count"));
            r.setCreatedAt(rs.getTimestamp("created_at").toInstant());
            r.setUpdatedAt(rs.getTimestamp("updated_at").toInstant());
            return r;
        }, userEmail);
    }

    @Transactional
    public GroupDetailResponse createGroup(String callerEmail, CreateGroupRequest request) {
        requireAdmin(callerEmail);

        KeyHolder key = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                    "INSERT INTO user_group (name, description) VALUES (?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, request.getName());
            ps.setString(2, request.getDescription());
            return ps;
        }, key);

        Long groupId = key.getKey().longValue();
        if (request.getMemberEmails() != null) {
            for (String email : request.getMemberEmails()) {
                insertMember(groupId, email);
            }
        }
        return getGroupById(groupId);
    }

    @Transactional
    public GroupDetailResponse addMembers(String callerEmail, Long groupId, AddMembersRequest request) {
        requireAdmin(callerEmail);

        List<Long> targets = (request.getGroupIds() != null && !request.getGroupIds().isEmpty())
                ? request.getGroupIds() : List.of(groupId);

        for (Long gid : targets) {
            for (String email : request.getUserEmails()) {
                insertMember(gid, email);
            }
        }
        return getGroupById(groupId);
    }

    @Transactional
    public void removeMembers(String callerEmail, Long groupId, RemoveMembersRequest request) {
        requireAdmin(callerEmail);
        for (String email : request.getUserEmails()) {
            jdbc.update("DELETE FROM user_group_member WHERE group_id = ? AND user_email = ?",
                    groupId, email);
        }
    }

    @Transactional
    public void deleteGroup(String callerEmail, Long groupId) {
        requireAdmin(callerEmail);
        jdbc.update("DELETE FROM user_group WHERE id = ?", groupId);
    }

    @Transactional
    public GroupSummaryResponse updateGroup(String callerEmail, Long groupId, UpdateGroupRequest request) {
        requireAdmin(callerEmail);
        if (request.getName() != null) {
            jdbc.update("UPDATE user_group SET name = ?, updated_at = now() WHERE id = ?",
                    request.getName(), groupId);
        }
        if (request.getDescription() != null) {
            jdbc.update("UPDATE user_group SET description = ?, updated_at = now() WHERE id = ?",
                    request.getDescription(), groupId);
        }
        return getAllGroups().stream()
                .filter(g -> g.getId().equals(groupId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Group not found: " + groupId));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private void requireAdmin(String userEmail) {
        String role = jdbc.queryForObject(
                "SELECT global_role FROM user_account WHERE user_email = ?",
                String.class, userEmail);
        if (!"GLOBAL_ADMIN".equals(role)) {
            throw new AccessDeniedException("Only admins can perform this action");
        }
    }

    private void insertMember(Long groupId, String email) {
        jdbc.update("""
                INSERT INTO user_group_member (group_id, user_email)
                VALUES (?, ?)
                ON CONFLICT (group_id, user_email) DO NOTHING
                """, groupId, email);
    }

    private List<MemberResponse> fetchMembers(Long groupId) {
        return jdbc.query("""
                SELECT user_email, created_at FROM user_group_member WHERE group_id = ? ORDER BY created_at
                """, (rs, i) -> {
            MemberResponse m = new MemberResponse();
            m.setUserEmail(rs.getString("user_email"));
            m.setJoinedAt(rs.getTimestamp("created_at").toInstant());
            return m;
        }, groupId);
    }

    private GroupDetailResponse toDetail(java.sql.ResultSet rs) throws java.sql.SQLException {
        GroupDetailResponse r = new GroupDetailResponse();
        r.setId(rs.getLong("id"));
        r.setName(rs.getString("name"));
        r.setDescription(rs.getString("description"));
        r.setCreatedAt(rs.getTimestamp("created_at").toInstant());
        r.setUpdatedAt(rs.getTimestamp("updated_at").toInstant());
        return r;
    }
}
