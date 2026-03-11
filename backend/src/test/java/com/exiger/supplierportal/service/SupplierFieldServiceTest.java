package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.clientsupplier.request.FieldUpdateRequest;
import com.exiger.supplierportal.dto.clientsupplier.request.PatchFieldsRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.FieldUpdateResult;
import com.exiger.supplierportal.dto.clientsupplier.response.PatchFieldsResponse;
import com.exiger.supplierportal.exception.ProfileNotFoundException;
import com.exiger.supplierportal.model.aboutpage.SupplierAboutPageProfile;
import com.exiger.supplierportal.model.aboutpage.SupplierFieldOverride;
import com.exiger.supplierportal.model.aboutpage.SupplierLegalIdentity;
import com.exiger.supplierportal.repository.aboutpage.SupplierFieldOverrideRepository;
import com.exiger.supplierportal.service.aboutpage.SupplierFieldService;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@ActiveProfiles("test")
class SupplierFieldServiceTest {

    @Autowired
    private SupplierFieldService supplierFieldService;

    @Autowired
    private SupplierFieldOverrideRepository overrideRepository;

    @Autowired
    private EntityManager entityManager;

    @Autowired
    private PlatformTransactionManager transactionManager;

    private SupplierAboutPageProfile profile;
    private SupplierLegalIdentity legalIdentity;

    @BeforeEach
    void setUp() {
        profile = new SupplierAboutPageProfile();
        profile.setSupplierId("SUP-FIELD-TEST");

        legalIdentity = new SupplierLegalIdentity();
        legalIdentity.setLegalName("Original Name");

        // Commit setup data so REQUIRES_NEW transactions in the service can see it
        new TransactionTemplate(transactionManager).execute(status -> {
            entityManager.persist(profile);
            legalIdentity.setProfile(profile);
            entityManager.persist(legalIdentity);
            return null;
        });
    }

    @AfterEach
    void tearDown() {
        // Clean up committed test data (not covered by rollback since setUp committed it)
        new TransactionTemplate(transactionManager).execute(status -> {
            entityManager.createQuery(
                    "DELETE FROM SupplierFieldOverride o WHERE o.profile.supplierId IN ('SUP-FIELD-TEST', 'SUP-OTHER-FIELD')")
                    .executeUpdate();
            entityManager.createQuery(
                    "DELETE FROM SupplierLegalIdentity l WHERE l.profile.supplierId IN ('SUP-FIELD-TEST', 'SUP-OTHER-FIELD')")
                    .executeUpdate();
            entityManager.createQuery(
                    "DELETE FROM SupplierAboutPageProfile p WHERE p.supplierId IN ('SUP-FIELD-TEST', 'SUP-OTHER-FIELD')")
                    .executeUpdate();
            return null;
        });
    }

    // ========== SUCCESSFUL UPDATE ==========

    @Test
    void patchFields_WhenFieldIsValid_ShouldUpdateEntityAndCreateOverride() {
        PatchFieldsRequest request = makeRequest(
                makeFieldUpdate("legal_identity", legalIdentity.getId(), "legalName", "Updated Name")
        );

        PatchFieldsResponse response = supplierFieldService.patchFields(profile.getSupplierId(), request);

        assertThat(response.getResults()).hasSize(1);
        assertThat(response.getResults().get(0).getStatus()).isEqualTo("success");
        assertThat(response.getResults().get(0).getFieldName()).isEqualTo("legalName");

        // Verify the entity was updated in the DB
        entityManager.clear();
        SupplierLegalIdentity updated = entityManager.find(SupplierLegalIdentity.class, legalIdentity.getId());
        assertThat(updated.getLegalName()).isEqualTo("Updated Name");

        // Verify an override record was created
        Optional<SupplierFieldOverride> override = overrideRepository
                .findByEntityTypeAndEntityIdAndFieldName("legal_identity", legalIdentity.getId(), "legalName");
        assertThat(override).isPresent();
        assertThat(override.get().getUserOverridden()).isTrue();
        assertThat(override.get().getOverriddenAt()).isNotNull();
    }

    // ========== UNKNOWN ENTITY TYPE ==========

    @Test
    void patchFields_WhenEntityTypeUnknown_ShouldReturnErrorResultNotThrow() {
        PatchFieldsRequest request = makeRequest(
                makeFieldUpdate("nonexistent_type", 1L, "someField", "value")
        );

        PatchFieldsResponse response = supplierFieldService.patchFields(profile.getSupplierId(), request);

        assertThat(response.getResults()).hasSize(1);
        FieldUpdateResult result = response.getResults().get(0);
        assertThat(result.getStatus()).isEqualTo("error");
        assertThat(result.getError()).contains("Unknown entity type");
        assertThat(result.getEntityType()).isEqualTo("nonexistent_type");
    }

    // ========== UNKNOWN FIELD NAME ==========

    @Test
    void patchFields_WhenFieldNameUnknown_ShouldReturnErrorResultNotThrow() {
        PatchFieldsRequest request = makeRequest(
                makeFieldUpdate("legal_identity", legalIdentity.getId(), "nonExistentField", "value")
        );

        PatchFieldsResponse response = supplierFieldService.patchFields(profile.getSupplierId(), request);

        assertThat(response.getResults()).hasSize(1);
        FieldUpdateResult result = response.getResults().get(0);
        assertThat(result.getStatus()).isEqualTo("error");
        assertThat(result.getError()).contains("does not exist on entity");
        assertThat(result.getFieldName()).isEqualTo("nonExistentField");
    }

    // ========== OWNERSHIP REJECTION ==========

    @Test
    void patchFields_WhenEntityBelongsToDifferentProfile_ShouldReturnOwnershipError() {
        // Set up a second profile with its own legal identity (must be committed for REQUIRES_NEW to see it)
        SupplierAboutPageProfile otherProfile = new SupplierAboutPageProfile();
        otherProfile.setSupplierId("SUP-OTHER-FIELD");

        SupplierLegalIdentity otherLegalIdentity = new SupplierLegalIdentity();
        otherLegalIdentity.setLegalName("Other Name");

        new TransactionTemplate(transactionManager).execute(status -> {
            entityManager.persist(otherProfile);
            otherLegalIdentity.setProfile(otherProfile);
            entityManager.persist(otherLegalIdentity);
            return null;
        });

        // Try to patch the other supplier's legal identity using the first profile's supplierId
        PatchFieldsRequest request = makeRequest(
                makeFieldUpdate("legal_identity", otherLegalIdentity.getId(), "legalName", "Hijacked")
        );

        PatchFieldsResponse response = supplierFieldService.patchFields(profile.getSupplierId(), request);

        assertThat(response.getResults()).hasSize(1);
        FieldUpdateResult result = response.getResults().get(0);
        assertThat(result.getStatus()).isEqualTo("error");
        assertThat(result.getError()).contains("does not belong to this supplier profile");

        // Verify the other profile's entity was NOT modified
        entityManager.clear();
        SupplierLegalIdentity unchanged = entityManager.find(SupplierLegalIdentity.class, otherLegalIdentity.getId());
        assertThat(unchanged.getLegalName()).isEqualTo("Other Name");
    }

    // ========== ONE BAD FIELD DOESN'T BLOCK OTHERS ==========

    @Test
    void patchFields_WhenOneBadFieldAndOneGood_ShouldPersistGoodAndReturnBothResults() {
        PatchFieldsRequest request = makeRequest(
                makeFieldUpdate("legal_identity", legalIdentity.getId(), "legalName", "Good Update"),
                makeFieldUpdate("nonexistent_type", 99L, "someField", "bad")
        );

        PatchFieldsResponse response = supplierFieldService.patchFields(profile.getSupplierId(), request);

        assertThat(response.getResults()).hasSize(2);

        FieldUpdateResult goodResult = response.getResults().stream()
                .filter(r -> "success".equals(r.getStatus())).findFirst().orElseThrow();
        FieldUpdateResult badResult = response.getResults().stream()
                .filter(r -> "error".equals(r.getStatus())).findFirst().orElseThrow();

        assertThat(goodResult.getFieldName()).isEqualTo("legalName");
        assertThat(badResult.getEntityType()).isEqualTo("nonexistent_type");

        // Verify the valid field was actually persisted despite the bad one
        entityManager.clear();
        SupplierLegalIdentity updated = entityManager.find(SupplierLegalIdentity.class, legalIdentity.getId());
        assertThat(updated.getLegalName()).isEqualTo("Good Update");
    }

    @Test
    void patchFields_WhenOneDbFailureAndOneSuccess_ShouldCommitSuccessAndIsolateFailure() {
        // The second update targets a valid entity type but a non-existent ID,
        // so it fails inside its own REQUIRES_NEW transaction.
        // The first update must still be committed independently.
        PatchFieldsRequest request = makeRequest(
                makeFieldUpdate("legal_identity", legalIdentity.getId(), "legalName", "Isolated Update"),
                makeFieldUpdate("legal_identity", 999999L, "legalName", "Should Fail")
        );

        PatchFieldsResponse response = supplierFieldService.patchFields(profile.getSupplierId(), request);

        assertThat(response.getResults()).hasSize(2);
        assertThat(response.getResults().get(0).getStatus()).isEqualTo("success");
        assertThat(response.getResults().get(1).getStatus()).isEqualTo("error");
        assertThat(response.getResults().get(1).getError()).contains("not found");

        // The first update must be committed even though the second failed
        entityManager.clear();
        SupplierLegalIdentity updated = entityManager.find(SupplierLegalIdentity.class, legalIdentity.getId());
        assertThat(updated.getLegalName()).isEqualTo("Isolated Update");
    }

    // ========== PROFILE ENTITY TYPE ==========

    @Test
    void patchFields_WhenEntityTypeIsProfile_ShouldUpdateProfileField() {
        PatchFieldsRequest request = makeRequest(
                makeFieldUpdate("profile", profile.getId(), "executiveSummary", "Updated summary")
        );

        PatchFieldsResponse response = supplierFieldService.patchFields(profile.getSupplierId(), request);

        assertThat(response.getResults()).hasSize(1);
        assertThat(response.getResults().get(0).getStatus()).isEqualTo("success");
        assertThat(response.getResults().get(0).getFieldName()).isEqualTo("executiveSummary");

        entityManager.clear();
        SupplierAboutPageProfile updated = entityManager.find(SupplierAboutPageProfile.class, profile.getId());
        assertThat(updated.getExecutiveSummary()).isEqualTo("Updated summary");

        Optional<SupplierFieldOverride> override = overrideRepository
                .findByEntityTypeAndEntityIdAndFieldName("profile", profile.getId(), "executiveSummary");
        assertThat(override).isPresent();
        assertThat(override.get().getUserOverridden()).isTrue();
    }

    @Test
    void patchFields_WhenFieldIsSupplierIdOnProfile_ShouldReturnErrorResult() {
        PatchFieldsRequest request = makeRequest(
                makeFieldUpdate("profile", profile.getId(), "supplierId", "SUP-HIJACKED")
        );

        PatchFieldsResponse response = supplierFieldService.patchFields(profile.getSupplierId(), request);

        assertThat(response.getResults()).hasSize(1);
        FieldUpdateResult result = response.getResults().get(0);
        assertThat(result.getStatus()).isEqualTo("error");
        assertThat(result.getError()).contains("does not exist on entity");

        // Verify the supplierId was NOT changed
        entityManager.clear();
        SupplierAboutPageProfile unchanged = entityManager.find(SupplierAboutPageProfile.class, profile.getId());
        assertThat(unchanged.getSupplierId()).isEqualTo("SUP-FIELD-TEST");
    }

    // ========== AUDIT FIELD REJECTION ==========

    @Test
    void patchFields_WhenFieldIsAuditField_ShouldReturnErrorResult() {
        PatchFieldsRequest request = makeRequest(
                makeFieldUpdate("profile", profile.getId(), "createdAt", "2024-01-01T00:00:00Z"),
                makeFieldUpdate("profile", profile.getId(), "updatedAt", "2024-01-01T00:00:00Z")
        );

        PatchFieldsResponse response = supplierFieldService.patchFields(profile.getSupplierId(), request);

        assertThat(response.getResults()).hasSize(2);
        response.getResults().forEach(result -> {
            assertThat(result.getStatus()).isEqualTo("error");
            assertThat(result.getError()).contains("does not exist on entity");
        });
    }

    // ========== PROFILE NOT FOUND ==========

    @Test
    void patchFields_WhenProfileNotFound_ShouldThrowProfileNotFoundException() {
        PatchFieldsRequest request = makeRequest(
                makeFieldUpdate("legal_identity", legalIdentity.getId(), "legalName", "value")
        );

        assertThatThrownBy(() -> supplierFieldService.patchFields("SUP-DOES-NOT-EXIST", request))
                .isInstanceOf(ProfileNotFoundException.class)
                .hasMessageContaining("supplierId");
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
