package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.aboutpage.SupplierAboutPageResponse;
import com.exiger.supplierportal.dto.aboutpage.SupplierAboutPageResponse.*;
import com.exiger.supplierportal.exception.ProfileNotFoundException;
import com.exiger.supplierportal.security.AccessEvaluator;
import com.exiger.supplierportal.service.aboutpage.SupplierAboutPageService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;

import java.math.BigDecimal;
import java.util.List;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SupplierAboutPageControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private SupplierAboutPageService supplierAboutPageService;

    @MockitoBean
    private AccessEvaluator accessEvaluator;

    private RequestPostProcessor mockAuthentication(String userEmail) {
        OidcUser oidcUser = mock(OidcUser.class);
        when(oidcUser.getAttribute("preferred_username")).thenReturn(userEmail);
        Authentication auth = new UsernamePasswordAuthenticationToken(oidcUser, null, List.of());
        return SecurityMockMvcRequestPostProcessors.authentication(auth);
    }

    // ── Response tests ────────────────────────────────────────────────────────

    @Test
    void getAboutPageData_WhenProfileExists_ShouldReturnFullResponse() throws Exception {
        // Given
        SupplierAboutPageResponse response = buildMockResponse("Pacnet");
        when(accessEvaluator.isActive("CLIENT-001", "Pacnet")).thenReturn(true);
        when(supplierAboutPageService.getAboutPageData("CLIENT-001", "Pacnet")).thenReturn(response);

        // When & Then
        mockMvc.perform(get("/api/suppliers/Pacnet/about")
                        .with(mockAuthentication("user@test.com"))
                        .param("clientId", "CLIENT-001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.supplierId").value("Pacnet"))
                .andExpect(jsonPath("$.profile.overallCriticalityTier").value("High"))
                .andExpect(jsonPath("$.profile.compositeRiskScore").value(7.25))
                .andExpect(jsonPath("$.legalIdentity.legalName").value("Pacnet Inc."))
                .andExpect(jsonPath("$.legalIdentity.ultimateBeneficialOwners[0].ownerName").value("Jane Doe"))
                .andExpect(jsonPath("$.capabilities[0].capabilityDomain").value("Cloud Infrastructure"))
                .andExpect(jsonPath("$.criticalityFactors[0].rating").value(4))
                .andExpect(jsonPath("$.riskAssessments[0].riskLevel").value("High"))
                .andExpect(jsonPath("$.mitigationPlanItems[0].status").value("In Progress"));
    }

    @Test
    void getAboutPageData_WhenProfileNotFound_ShouldReturn404() throws Exception {
        // Given
        when(accessEvaluator.isActive("CLIENT-001", "unknown-supplier")).thenReturn(true);
        when(supplierAboutPageService.getAboutPageData("CLIENT-001", "unknown-supplier"))
                .thenThrow(new ProfileNotFoundException("unknown-supplier"));

        // When & Then
        mockMvc.perform(get("/api/suppliers/unknown-supplier/about")
                        .with(mockAuthentication("user@test.com"))
                        .param("clientId", "CLIENT-001"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Supplier profile not found for supplierId: unknown-supplier"));
    }

    @Test
    void getAboutPageData_WhenProfileExistsWithNoChildren_ShouldReturnEmptyLists() throws Exception {
        // Given — profile only, all list sections empty
        SupplierAboutPageResponse response = new SupplierAboutPageResponse();
        response.setSupplierId("Pacnet");
        Profile profile = new Profile();
        profile.setOverallCriticalityTier("Low");
        response.setProfile(profile);
        response.setCapabilities(List.of());
        response.setCorporateStructureEntries(List.of());
        response.setTechnicalDepths(List.of());
        response.setCriticalityFactors(List.of());
        response.setDomainWeightedScores(List.of());
        response.setRiskAssessments(List.of());
        response.setInherentResidualRisks(List.of());
        response.setOperationalResilienceControls(List.of());
        response.setFourthPartyExposures(List.of());
        response.setMonitoringFramework(List.of());
        response.setMitigationPlanItems(List.of());

        when(accessEvaluator.isActive("CLIENT-001", "Pacnet")).thenReturn(true);
        when(supplierAboutPageService.getAboutPageData("CLIENT-001", "Pacnet")).thenReturn(response);

        // When & Then
        mockMvc.perform(get("/api/suppliers/Pacnet/about")
                        .with(mockAuthentication("user@test.com"))
                        .param("clientId", "CLIENT-001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.supplierId").value("Pacnet"))
                .andExpect(jsonPath("$.capabilities").isEmpty())
                .andExpect(jsonPath("$.riskAssessments").isEmpty());
    }

    // ── Security tests ────────────────────────────────────────────────────────

    @Test
    void getAboutPageData_WhenUnauthenticated_ShouldRedirectToLogin() throws Exception {
        // OAuth2 login redirects unauthenticated requests to the login page (302)
        mockMvc.perform(get("/api/suppliers/Pacnet/about")
                        .param("clientId", "CLIENT-001"))
                .andExpect(status().is3xxRedirection());
    }

    @Test
    void getAboutPageData_WhenUserLacksAccess_ShouldReturn403() throws Exception {
        // Given — user is authenticated but not linked to this supplier
        when(accessEvaluator.isActive("CLIENT-001", "Pacnet")).thenReturn(false);

        // When & Then
        mockMvc.perform(get("/api/suppliers/Pacnet/about")
                        .with(mockAuthentication("unrelated@test.com"))
                        .param("clientId", "CLIENT-001"))
                .andExpect(status().isForbidden());
    }

    @Test
    void getAboutPageData_WhenRelationshipNotFound_ShouldReturn400() throws Exception {
        // Given — clientId/supplierId combination doesn't exist in the system
        when(accessEvaluator.isActive("UNKNOWN-CLIENT", "Pacnet"))
                .thenThrow(new IllegalArgumentException("Client-supplier relationship not found"));

        // When & Then
        mockMvc.perform(get("/api/suppliers/Pacnet/about")
                        .with(mockAuthentication("user@test.com"))
                        .param("clientId", "UNKNOWN-CLIENT"))
                .andExpect(status().isBadRequest());
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private SupplierAboutPageResponse buildMockResponse(String supplierId) {
        SupplierAboutPageResponse response = new SupplierAboutPageResponse();
        response.setSupplierId(supplierId);

        Profile profile = new Profile();
        profile.setOverallCriticalityTier("High");
        profile.setCompositeRiskScore(new BigDecimal("7.25"));
        profile.setOverallSupplierRiskTier("High");
        profile.setRecommendedAction("Increase monitoring frequency");
        profile.setExecutiveSummary("Pacnet is a critical infrastructure supplier.");
        response.setProfile(profile);

        UltimateBeneficialOwner ubo = new UltimateBeneficialOwner();
        ubo.setId(1L);
        ubo.setOwnerName("Jane Doe");
        ubo.setOwnershipPercentage(new BigDecimal("51.00"));

        LegalIdentity legalIdentity = new LegalIdentity();
        legalIdentity.setId(1L);
        legalIdentity.setLegalName("Pacnet Inc.");
        legalIdentity.setCountryOfIncorporation("US");
        legalIdentity.setUltimateBeneficialOwners(List.of(ubo));
        response.setLegalIdentity(legalIdentity);

        ServiceProductClassification spc = new ServiceProductClassification();
        spc.setId(1L);
        spc.setPrimaryServiceCategory("IT Services");
        spc.setSoleSource(true);
        response.setServiceProductClassification(spc);

        Capability capability = new Capability();
        capability.setId(1L);
        capability.setCapabilityDomain("Cloud Infrastructure");
        capability.setInHouseOrOutsourced("In-House");
        response.setCapabilities(List.of(capability));

        CriticalityFactor criticalityFactor = new CriticalityFactor();
        criticalityFactor.setId(1L);
        criticalityFactor.setFactorName("Single Point of Failure");
        criticalityFactor.setRating(4);
        response.setCriticalityFactors(List.of(criticalityFactor));

        RiskAssessment riskAssessment = new RiskAssessment();
        riskAssessment.setId(1L);
        riskAssessment.setRiskDomain("Cybersecurity");
        riskAssessment.setRiskLevel("High");
        response.setRiskAssessments(List.of(riskAssessment));

        MitigationPlanItem mitigationItem = new MitigationPlanItem();
        mitigationItem.setId(1L);
        mitigationItem.setRiskIdentified("Lack of redundancy");
        mitigationItem.setStatus("In Progress");
        response.setMitigationPlanItems(List.of(mitigationItem));

        response.setCorporateStructureEntries(List.of());
        response.setTechnicalDepths(List.of());
        response.setDomainWeightedScores(List.of());
        response.setInherentResidualRisks(List.of());
        response.setOperationalResilienceControls(List.of());
        response.setFourthPartyExposures(List.of());
        response.setMonitoringFramework(List.of());

        return response;
    }
}
