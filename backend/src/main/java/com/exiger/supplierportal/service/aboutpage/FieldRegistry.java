package com.exiger.supplierportal.service.aboutpage;

import com.exiger.supplierportal.model.aboutpage.*;
import jakarta.annotation.PostConstruct;
import jakarta.persistence.Column;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import org.springframework.stereotype.Component;

import java.lang.reflect.Field;
import java.util.*;

@Component
public class FieldRegistry {

    private final Map<String, EntityFieldInfo> registry = new HashMap<>();

    public static class EntityFieldInfo {
        private final Class<?> entityClass;
        private final Map<String, Class<?>> fields;

        public EntityFieldInfo(Class<?> entityClass, Map<String, Class<?>> fields) {
            this.entityClass = entityClass;
            this.fields = fields;
        }

        public Class<?> getEntityClass() {
            return entityClass;
        }

        public Map<String, Class<?>> getFields() {
            return fields;
        }
    }

    @PostConstruct
    public void init() {
        registerEntity("profile", SupplierAboutPageProfile.class);
        registerEntity("legal_identity", SupplierLegalIdentity.class);
        registerEntity("service_product_classification", SupplierServiceProductClassification.class);
        registerEntity("capability", SupplierCapability.class);
        registerEntity("corporate_structure_entry", SupplierCorporateStructureEntry.class);
        registerEntity("criticality_factor", SupplierCriticalityFactor.class);
        registerEntity("domain_weighted_score", SupplierDomainWeightedScore.class);
        registerEntity("fourth_party_exposure", SupplierFourthPartyExposure.class);
        registerEntity("inherent_residual_risk", SupplierInherentResidualRisk.class);
        registerEntity("mitigation_plan_item", SupplierMitigationPlanItem.class);
        registerEntity("monitoring_framework", SupplierMonitoringFramework.class);
        registerEntity("operational_resilience_control", SupplierOperationalResilienceControl.class);
        registerEntity("risk_assessment", SupplierRiskAssessment.class);
        registerEntity("technical_depth", SupplierTechnicalDepth.class);
        registerEntity("ultimate_beneficial_owner", SupplierUltimateBeneficialOwner.class);
    }

    private void registerEntity(String entityType, Class<?> entityClass) {
        Map<String, Class<?>> fieldMap = new LinkedHashMap<>();
        Set<String> excludedFields = Set.of("id", "createdAt", "updatedAt", "supplierId");

        for (Field field : entityClass.getDeclaredFields()) {
            if (excludedFields.contains(field.getName())) {
                continue;
            }
            // Skip relationship fields (those with @JoinColumn or entity/collection types)
            if (field.isAnnotationPresent(JoinColumn.class)) {
                continue;
            }
            if (field.isAnnotationPresent(Id.class)) {
                continue;
            }
            // Only include fields with @Column annotation
            if (field.isAnnotationPresent(Column.class)) {
                fieldMap.put(field.getName(), field.getType());
            }
        }

        registry.put(entityType, new EntityFieldInfo(entityClass, fieldMap));
    }

    public boolean hasEntityType(String entityType) {
        return registry.containsKey(entityType);
    }

    public EntityFieldInfo getEntityFieldInfo(String entityType) {
        return registry.get(entityType);
    }

    public Set<String> getEntityTypes() {
        return registry.keySet();
    }
}
