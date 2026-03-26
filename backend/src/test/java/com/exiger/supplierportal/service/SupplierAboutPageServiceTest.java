package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.aboutpage.SupplierAboutPageResponse;
import com.exiger.supplierportal.enums.SupplierStatus;
import com.exiger.supplierportal.exception.ProfileNotFoundException;
import com.exiger.supplierportal.model.Client;
import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.model.aboutpage.*;
import com.exiger.supplierportal.service.aboutpage.SupplierAboutPageService;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class SupplierAboutPageServiceTest {

    @Autowired
    private SupplierAboutPageService supplierAboutPageService;

    @Autowired
    private EntityManager entityManager;

    private SupplierAboutPageProfile profile;

    @BeforeEach
    void setUp() {
        Client client = new Client();
        client.setClientId("TEST-CLIENT-001");
        client.setClientName("Test Client");
        entityManager.persist(client);

        ClientSupplier clientSupplier = new ClientSupplier();
        clientSupplier.setClient(client);
        clientSupplier.setSupplierId("Pacnet");
        clientSupplier.setSupplierName("Pacnet");
        clientSupplier.setStatus(SupplierStatus.INVITED);
        entityManager.persist(clientSupplier);

        profile = new SupplierAboutPageProfile();
        profile.setClientSupplier(clientSupplier);
        profile.setSupplierId("Pacnet");
        profile.setTemplateVersion("v1");
        profile.setOverallCriticalityTier("High");
        profile.setCompositeRiskScore(new BigDecimal("7.250"));
        profile.setOverallSupplierRiskTier("High");
        profile.setRecommendedAction("Increase monitoring frequency");
        profile.setExecutiveSummary("Pacnet is a critical infrastructure supplier.");
        profile.setCreatedAt(Instant.now());
        profile.setUpdatedAt(Instant.now());
        entityManager.persist(profile);

        entityManager.flush();
    }

    @Test
    void getAboutPageData_WhenProfileExists_ShouldReturnProfile() {
        SupplierAboutPageResponse response = supplierAboutPageService.getAboutPageData("TEST-CLIENT-001", "Pacnet");

        assertThat(response.getSupplierId()).isEqualTo("Pacnet");
        assertThat(response.getProfile().getOverallCriticalityTier()).isEqualTo("High");
        assertThat(response.getProfile().getCompositeRiskScore()).isEqualByComparingTo("7.250");
        assertThat(response.getProfile().getRecommendedAction()).isEqualTo("Increase monitoring frequency");
    }

    @Test
    void getAboutPageData_WhenProfileNotFound_ShouldThrow404() {
        assertThatThrownBy(() -> supplierAboutPageService.getAboutPageData("TEST-CLIENT-001", "nonexistent"))
                .isInstanceOf(ProfileNotFoundException.class)
                .hasMessageContaining("nonexistent");
    }

    @Test
    void getAboutPageData_WithLegalIdentityAndUBOs_ShouldReturnNested() {
        SupplierLegalIdentity legalIdentity = new SupplierLegalIdentity();
        legalIdentity.setProfile(profile);
        legalIdentity.setLegalName("Pacnet Inc.");
        legalIdentity.setCountryOfIncorporation("US");
        legalIdentity.setYearEstablished(2001);
        entityManager.persist(legalIdentity);

        SupplierUltimateBeneficialOwner ubo = new SupplierUltimateBeneficialOwner();
        ubo.setLegalIdentity(legalIdentity);
        ubo.setOwnerName("Jane Doe");
        ubo.setOwnershipPercentage(new BigDecimal("51.00"));
        entityManager.persist(ubo);

        entityManager.flush();
        entityManager.clear();

        SupplierAboutPageResponse response = supplierAboutPageService.getAboutPageData("TEST-CLIENT-001", "Pacnet");

        assertThat(response.getLegalIdentity()).isNotNull();
        assertThat(response.getLegalIdentity().getLegalName()).isEqualTo("Pacnet Inc.");
        assertThat(response.getLegalIdentity().getYearEstablished()).isEqualTo(2001);
        assertThat(response.getLegalIdentity().getUltimateBeneficialOwners()).hasSize(1);
        assertThat(response.getLegalIdentity().getUltimateBeneficialOwners().get(0).getOwnerName()).isEqualTo("Jane Doe");
    }

    @Test
    void getAboutPageData_WithNoLegalIdentity_ShouldReturnNullLegalIdentity() {
        SupplierAboutPageResponse response = supplierAboutPageService.getAboutPageData("TEST-CLIENT-001", "Pacnet");

        assertThat(response.getLegalIdentity()).isNull();
    }

    @Test
    void getAboutPageData_WithCapabilities_ShouldReturnCapabilitiesList() {
        SupplierCapability cap1 = new SupplierCapability();
        cap1.setProfile(profile);
        cap1.setCapabilityDomain("Cloud Infrastructure");
        cap1.setInHouseOrOutsourced("In-House");
        entityManager.persist(cap1);

        SupplierCapability cap2 = new SupplierCapability();
        cap2.setProfile(profile);
        cap2.setCapabilityDomain("Managed Security");
        cap2.setInHouseOrOutsourced("Outsourced");
        entityManager.persist(cap2);

        entityManager.flush();
        entityManager.clear();

        SupplierAboutPageResponse response = supplierAboutPageService.getAboutPageData("TEST-CLIENT-001", "Pacnet");

        assertThat(response.getCapabilities()).hasSize(2);
        assertThat(response.getCapabilities()).extracting("capabilityDomain")
                .containsExactlyInAnyOrder("Cloud Infrastructure", "Managed Security");
    }

    @Test
    void getAboutPageData_WithNoChildren_ShouldReturnEmptyLists() {
        SupplierAboutPageResponse response = supplierAboutPageService.getAboutPageData("TEST-CLIENT-001", "Pacnet");

        assertThat(response.getCapabilities()).isEmpty();
        assertThat(response.getCorporateStructureEntries()).isEmpty();
        assertThat(response.getCriticalityFactors()).isEmpty();
        assertThat(response.getRiskAssessments()).isEmpty();
        assertThat(response.getMitigationPlanItems()).isEmpty();
    }

    @Test
    void getAboutPageData_WithRiskAssessments_ShouldReturnRiskData() {
        SupplierRiskAssessment risk = new SupplierRiskAssessment();
        risk.setProfile(profile);
        risk.setRiskDomain("Cybersecurity");
        risk.setRiskLevel("High");
        risk.setAreaOrMetric("Data breach exposure");
        entityManager.persist(risk);

        entityManager.flush();
        entityManager.clear();

        SupplierAboutPageResponse response = supplierAboutPageService.getAboutPageData("TEST-CLIENT-001", "Pacnet");

        assertThat(response.getRiskAssessments()).hasSize(1);
        assertThat(response.getRiskAssessments().get(0).getRiskDomain()).isEqualTo("Cybersecurity");
        assertThat(response.getRiskAssessments().get(0).getRiskLevel()).isEqualTo("High");
    }

    @Test
    void getAboutPageData_WithServiceProductClassification_ShouldReturnClassification() {
        SupplierServiceProductClassification spc = new SupplierServiceProductClassification();
        spc.setProfile(profile);
        spc.setPrimaryServiceCategory("IT Services");
        spc.setNaicsIndustryCode("541511");
        spc.setSoleSource(true);
        entityManager.persist(spc);

        entityManager.flush();
        entityManager.clear();

        SupplierAboutPageResponse response = supplierAboutPageService.getAboutPageData("TEST-CLIENT-001", "Pacnet");

        assertThat(response.getServiceProductClassification()).isNotNull();
        assertThat(response.getServiceProductClassification().getPrimaryServiceCategory()).isEqualTo("IT Services");
        assertThat(response.getServiceProductClassification().getSoleSource()).isTrue();
    }
}
