package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.clientsupplier.request.FieldUpdateRequest;
import com.exiger.supplierportal.dto.clientsupplier.request.PatchFieldsRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.FieldUpdateResult;
import com.exiger.supplierportal.dto.clientsupplier.response.PatchFieldsResponse;
import com.exiger.supplierportal.exception.ProfileNotFoundException;
import com.exiger.supplierportal.service.aboutpage.SupplierFieldService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {"api.token=test-token-123"})
@AutoConfigureMockMvc(addFilters = false)
@ActiveProfiles("test")
class SupplierFieldControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private SupplierFieldService supplierFieldService;

    @Autowired
    private ObjectMapper objectMapper;

    // ========== SUCCESSFUL UPDATE ==========

    @Test
    void patchFields_WhenValid_ShouldReturn200WithSuccessResult() throws Exception {
        PatchFieldsRequest request = makeRequest(
                makeFieldUpdate("legal_identity", 1L, "legalName", "Acme Corp")
        );

        FieldUpdateResult result = FieldUpdateResult.success("legal_identity", 1L, "legalName", "Acme Corp");
        when(supplierFieldService.patchFields(eq("SUP-001"), any(PatchFieldsRequest.class)))
                .thenReturn(new PatchFieldsResponse(List.of(result)));

        mockMvc.perform(patch("/api/suppliers/SUP-001/fields")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.results[0].entityType").value("legal_identity"))
                .andExpect(jsonPath("$.results[0].fieldName").value("legalName"))
                .andExpect(jsonPath("$.results[0].updatedValue").value("Acme Corp"))
                .andExpect(jsonPath("$.results[0].status").value("success"));
    }

    // ========== VALIDATION ERRORS ==========

    @Test
    void patchFields_WhenFieldsListEmpty_ShouldReturn400() throws Exception {
        PatchFieldsRequest request = new PatchFieldsRequest();
        request.setFields(List.of());

        mockMvc.perform(patch("/api/suppliers/SUP-001/fields")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void patchFields_WhenRequestBodyMissing_ShouldReturn400() throws Exception {
        mockMvc.perform(patch("/api/suppliers/SUP-001/fields")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }

    // ========== 404 PROFILE NOT FOUND ==========

    @Test
    void patchFields_WhenProfileNotFound_ShouldReturn404() throws Exception {
        PatchFieldsRequest request = makeRequest(
                makeFieldUpdate("legal_identity", 1L, "legalName", "Acme Corp")
        );

        when(supplierFieldService.patchFields(eq("SUP-UNKNOWN"), any(PatchFieldsRequest.class)))
                .thenThrow(new ProfileNotFoundException("SUP-UNKNOWN"));

        mockMvc.perform(patch("/api/suppliers/SUP-UNKNOWN/fields")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Supplier profile not found for supplierId: SUP-UNKNOWN"));
    }

    // ========== MIXED RESULTS (ONE BAD FIELD DOESN'T BLOCK OTHERS) ==========

    @Test
    void patchFields_WhenMixedResults_ShouldReturn200WithBothSuccessAndErrorResults() throws Exception {
        PatchFieldsRequest request = makeRequest(
                makeFieldUpdate("legal_identity", 1L, "legalName", "Acme Corp"),
                makeFieldUpdate("unknown_type", 99L, "someField", "value")
        );

        List<FieldUpdateResult> results = List.of(
                FieldUpdateResult.success("legal_identity", 1L, "legalName", "Acme Corp"),
                FieldUpdateResult.error("unknown_type", 99L, "someField", "value", "Unknown entity type: 'unknown_type'")
        );

        when(supplierFieldService.patchFields(eq("SUP-001"), any(PatchFieldsRequest.class)))
                .thenReturn(new PatchFieldsResponse(results));

        mockMvc.perform(patch("/api/suppliers/SUP-001/fields")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.results.length()").value(2))
                .andExpect(jsonPath("$.results[0].status").value("success"))
                .andExpect(jsonPath("$.results[1].status").value("error"))
                .andExpect(jsonPath("$.results[1].error").value("Unknown entity type: 'unknown_type'"));
    }

    // ========== HELPERS ==========

    private PatchFieldsRequest makeRequest(FieldUpdateRequest... updates) {
        PatchFieldsRequest req = new PatchFieldsRequest();
        req.setFields(List.of(updates));
        return req;
    }

    private FieldUpdateRequest makeFieldUpdate(String entityType, Long entityId, String fieldName, Object value) {
        FieldUpdateRequest req = new FieldUpdateRequest();
        req.setEntityType(entityType);
        req.setEntityId(entityId);
        req.setFieldName(fieldName);
        req.setUpdatedValue(value);
        return req;
    }
}
