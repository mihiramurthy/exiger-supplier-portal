package com.exiger.supplierportal.dto.aboutpage.llm;

import com.exiger.supplierportal.dto.aboutpage.llm.jackson.FlexibleBigDecimalDeserializer;
import com.exiger.supplierportal.dto.aboutpage.llm.jackson.StringOrStringArrayToStringDeserializer;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

/**
 * JSON shape aligned with {@link com.exiger.supplierportal.model.aboutpage.SupplierAboutPageProfile}
 * and related entities (no JPA ids; nested legal identity includes UBOs). Used as LLM output and API response.
 */
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SupplierAboutPageLlmResult {
    private String templateVersion;
    private String overallCriticalityTier;
    @JsonDeserialize(using = FlexibleBigDecimalDeserializer.class)
    private BigDecimal compositeRiskScore;
    private String overallSupplierRiskTier;
    private String recommendedAction;

    @JsonDeserialize(using = StringOrStringArrayToStringDeserializer.class)
    private String executiveSummary;

    private SupplierLegalIdentityLlmDto legalIdentity;
    private SupplierServiceProductClassificationLlmDto serviceProductClassification;

    private List<SupplierCapabilityLlmDto> capabilities;
    private List<SupplierCorporateStructureEntryLlmDto> corporateStructureEntries;
    private List<SupplierCriticalityFactorLlmDto> criticalityFactors;
    private List<SupplierDomainWeightedScoreLlmDto> domainWeightedScores;
    private List<SupplierFourthPartyExposureLlmDto> fourthPartyExposures;
    private List<SupplierInherentResidualRiskLlmDto> inherentResidualRisks;
    private List<SupplierMitigationPlanItemLlmDto> mitigationPlanItems;
    private List<SupplierMonitoringFrameworkLlmDto> monitoringFrameworks;
    private List<SupplierOperationalResilienceControlLlmDto> operationalResilienceControls;
    private List<SupplierRiskAssessmentLlmDto> riskAssessments;
    private List<SupplierTechnicalDepthLlmDto> technicalDepths;
}
