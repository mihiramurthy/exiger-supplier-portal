package com.exiger.supplierportal.service.aboutpage;

import com.exiger.supplierportal.dto.clientsupplier.request.FieldUpdateRequest;
import com.exiger.supplierportal.dto.clientsupplier.request.PatchFieldsRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.FieldUpdateResult;
import com.exiger.supplierportal.dto.clientsupplier.response.PatchFieldsResponse;
import com.exiger.supplierportal.exception.ProfileNotFoundException;
import com.exiger.supplierportal.model.aboutpage.SupplierAboutPageProfile;
import com.exiger.supplierportal.model.aboutpage.SupplierFieldOverride;
import com.exiger.supplierportal.model.aboutpage.SupplierLegalIdentity;
import com.exiger.supplierportal.repository.aboutpage.*;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.lang.reflect.Field;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class SupplierFieldService {

    private final SupplierAboutPageProfileRepository profileRepository;
    private final SupplierFieldOverrideRepository overrideRepository;
    private final FieldRegistry fieldRegistry;
    private final EntityManager entityManager;

    @Transactional
    public PatchFieldsResponse patchFields(String supplierId, PatchFieldsRequest request) {
        // TODO: Check if the supplier (by supplierId) is an admin. If not, reject with 403 Forbidden.

        SupplierAboutPageProfile profile = profileRepository.findBySupplierId(supplierId)
                .orElseThrow(() -> new ProfileNotFoundException(supplierId));

        List<FieldUpdateResult> results = new ArrayList<>();

        for (FieldUpdateRequest fieldUpdate : request.getFields()) {
            results.add(processFieldUpdate(profile, fieldUpdate));
        }

        return new PatchFieldsResponse(results);
    }

    private FieldUpdateResult processFieldUpdate(SupplierAboutPageProfile profile, FieldUpdateRequest fieldUpdate) {
        String entityType = fieldUpdate.getEntityType();
        Long entityId = fieldUpdate.getEntityId();
        String fieldName = fieldUpdate.getFieldName();
        Object updatedValue = fieldUpdate.getUpdatedValue();

        try {
            // 1. Validate entityType
            if (!fieldRegistry.hasEntityType(entityType)) {
                return FieldUpdateResult.error(entityType, entityId, fieldName, updatedValue,
                        "Unknown entity type: '" + entityType + "'");
            }

            FieldRegistry.EntityFieldInfo info = fieldRegistry.getEntityFieldInfo(entityType);
            Map<String, Class<?>> validFields = info.getFields();

            // 2. Validate fieldName
            if (!validFields.containsKey(fieldName)) {
                return FieldUpdateResult.error(entityType, entityId, fieldName, updatedValue,
                        "Field '" + fieldName + "' does not exist on entity '" + entityType + "'");
            }

            // 3. Load entity and verify ownership
            Class<?> entityClass = info.getEntityClass();
            Object entity = entityManager.find(entityClass, entityId);
            if (entity == null) {
                return FieldUpdateResult.error(entityType, entityId, fieldName, updatedValue,
                        "Entity '" + entityType + "' with id " + entityId + " not found");
            }

            if (!verifyOwnership(entity, entityType, profile)) {
                return FieldUpdateResult.error(entityType, entityId, fieldName, updatedValue,
                        "Entity '" + entityType + "' with id " + entityId + " does not belong to this supplier profile");
            }

            // 4. Convert and validate value
            Class<?> expectedType = validFields.get(fieldName);
            Object convertedValue = convertValue(updatedValue, expectedType, fieldName);

            // 5. Set the field value using reflection
            Field field = entityClass.getDeclaredField(fieldName);
            field.setAccessible(true);
            field.set(entity, convertedValue);

            // 6. Save entity
            entityManager.merge(entity);

            // 7. Upsert override record
            upsertOverride(profile, entityType, entityId, fieldName);

            return FieldUpdateResult.success(entityType, entityId, fieldName, updatedValue);

        } catch (Exception e) {
            return FieldUpdateResult.error(entityType, entityId, fieldName, updatedValue, e.getMessage());
        }
    }

    private boolean verifyOwnership(Object entity, String entityType, SupplierAboutPageProfile profile) {
        try {
            if ("profile".equals(entityType)) {
                SupplierAboutPageProfile p = (SupplierAboutPageProfile) entity;
                return p.getId().equals(profile.getId());
            }

            if ("ultimate_beneficial_owner".equals(entityType)) {
                // UBO belongs to legal_identity, which belongs to profile
                Field legalIdentityField = entity.getClass().getDeclaredField("legalIdentity");
                legalIdentityField.setAccessible(true);
                SupplierLegalIdentity legalIdentity = (SupplierLegalIdentity) legalIdentityField.get(entity);
                return legalIdentity != null && legalIdentity.getProfile().getId().equals(profile.getId());
            }

            // All other entities have a 'profile' field
            Field profileField = entity.getClass().getDeclaredField("profile");
            profileField.setAccessible(true);
            SupplierAboutPageProfile entityProfile = (SupplierAboutPageProfile) profileField.get(entity);
            return entityProfile != null && entityProfile.getId().equals(profile.getId());
        } catch (NoSuchFieldException | IllegalAccessException e) {
            return false;
        }
    }

    private Object convertValue(Object value, Class<?> targetType, String fieldName) {
        if (value == null) {
            return null;
        }

        String stringValue = value.toString();

        if (targetType == String.class) {
            return stringValue;
        }

        if (targetType == Integer.class || targetType == int.class) {
            int intValue;
            try {
                intValue = Integer.parseInt(stringValue);
            } catch (NumberFormatException e) {
                throw new IllegalArgumentException(
                        "Cannot convert '" + value + "' to Integer for field '" + fieldName + "'");
            }
            // Rating fields should be 1-5
            if (fieldName.equals("rating") && (intValue < 1 || intValue > 5)) {
                throw new IllegalArgumentException(
                        "Rating must be between 1 and 5, got: " + intValue);
            }
            return intValue;
        }

        if (targetType == BigDecimal.class) {
            try {
                return new BigDecimal(stringValue);
            } catch (NumberFormatException e) {
                throw new IllegalArgumentException(
                        "Cannot convert '" + value + "' to BigDecimal for field '" + fieldName + "'");
            }
        }

        if (targetType == Boolean.class || targetType == boolean.class) {
            if ("true".equalsIgnoreCase(stringValue) || "false".equalsIgnoreCase(stringValue)) {
                return Boolean.parseBoolean(stringValue);
            }
            throw new IllegalArgumentException(
                    "Cannot convert '" + value + "' to Boolean for field '" + fieldName + "'. Expected true or false");
        }

        if (targetType == Instant.class) {
            try {
                return Instant.parse(stringValue);
            } catch (Exception e) {
                throw new IllegalArgumentException(
                        "Cannot convert '" + value + "' to Instant for field '" + fieldName + "'. Expected ISO-8601 format");
            }
        }

        if (targetType == LocalDate.class) {
            try {
                return LocalDate.parse(stringValue);
            } catch (Exception e) {
                throw new IllegalArgumentException(
                        "Cannot convert '" + value + "' to LocalDate for field '" + fieldName + "'. Expected ISO-8601 date format (yyyy-MM-dd)");
            }
        }

        throw new IllegalArgumentException(
                "Unsupported field type: " + targetType.getSimpleName() + " for field '" + fieldName + "'");
    }

    private void upsertOverride(SupplierAboutPageProfile profile, String entityType, Long entityId, String fieldName) {
        Optional<SupplierFieldOverride> existing = overrideRepository
                .findByEntityTypeAndEntityIdAndFieldName(entityType, entityId, fieldName);

        SupplierFieldOverride override;
        if (existing.isPresent()) {
            override = existing.get();
        } else {
            override = new SupplierFieldOverride();
            override.setProfile(profile);
            override.setEntityType(entityType);
            override.setEntityId(entityId);
            override.setFieldName(fieldName);
        }
        override.setUserOverridden(true);
        override.setConfidence(new BigDecimal("1.00"));
        overrideRepository.save(override);
    }
}
