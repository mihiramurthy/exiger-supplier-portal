package com.exiger.supplierportal.dto.clientsupplier.request;

import com.exiger.supplierportal.enums.UserRole;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class UpdateUserRoleRequestTest {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void testSetterAndGetter_ShouldStoreAndReturnUserRole() {
        UpdateUserRoleRequest request = new UpdateUserRoleRequest();
        request.setUserRole(UserRole.ADMIN);

        assertEquals(UserRole.ADMIN, request.getUserRole());
    }

    @Test
    void testJsonSerialization_ShouldProduceCorrectJson() throws Exception {
        UpdateUserRoleRequest request = new UpdateUserRoleRequest();
        request.setUserRole(UserRole.SUPPLIER);

        String json = objectMapper.writeValueAsString(request);

        assertTrue(json.contains("SUPPLIER"));
    }

    @Test
    void testJsonDeserialization_ShouldParseCorrectly() throws Exception {
        String json = """
            {
                "userRole": "CLIENT_ADMIN"
            }
        """;

        UpdateUserRoleRequest request = objectMapper.readValue(json, UpdateUserRoleRequest.class);

        assertEquals(UserRole.CLIENT_ADMIN, request.getUserRole());
    }

    @Test
    void testDefaultConstructor_ShouldInitializeNull() {
        UpdateUserRoleRequest request = new UpdateUserRoleRequest();

        assertNull(request.getUserRole());
    }
}
