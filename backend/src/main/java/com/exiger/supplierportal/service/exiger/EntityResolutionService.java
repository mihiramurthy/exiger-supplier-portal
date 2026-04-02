package com.exiger.supplierportal.service.er;

import com.exiger.supplierportal.client.EntityResolutionClient;
import com.exiger.supplierportal.dto.er.ErApiResponse.*;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class EntityResolutionService {

    private static final Logger log = LoggerFactory.getLogger(EntityResolutionService.class);

    private final EntityResolutionClient erClient;
    private final JdbcTemplate jdbc;

    public void resolveAndSave(String supplierId, String companyName, String country) {
        saveEntities(supplierId, companyName, country);
        saveFamilies(supplierId, companyName);
    }

    private void saveEntities(String supplierId, String companyName, String country) {
        EntitySearchRequest req = new EntitySearchRequest();
        req.setCompanyName(companyName);
        Address addr = new Address();
        addr.setCountry(country);
        req.setAddress(addr);

        List<EntityResult> results = fetchEntityResults(req);

        for (EntityResult r : results) {
            String entityCountry = Optional.ofNullable(r.getHeadquartersAddress())
                    .map(Address::getCountry).orElse(null);
            jdbc.update("""
                INSERT INTO er_supplier_match
                    (supplier_id, match_type, ref_id, name, match_score, country)
                VALUES (?, 'ENTITY', ?, ?, ?, ?)
                ON CONFLICT (supplier_id, match_type, ref_id) DO UPDATE
                    SET name = EXCLUDED.name,
                        match_score = EXCLUDED.match_score,
                        country = EXCLUDED.country,
                        updated_at = now()
                """,
                supplierId, r.getId(), r.getEntityName(), r.getMatchScore(), entityCountry);
        }
    }

    private void saveFamilies(String supplierId, String companyName) {
        FamilySearchRequest req = new FamilySearchRequest();
        req.setCompanyName(companyName);

        List<FamilyResult> results = fetchFamilyResults(req);

        for (FamilyResult r : results) {
            jdbc.update("""
                INSERT INTO er_supplier_match
                    (supplier_id, match_type, ref_id, name, match_score, country, entity_count)
                VALUES (?, 'FAMILY', ?, ?, ?, ?, ?)
                ON CONFLICT (supplier_id, match_type, ref_id) DO UPDATE
                    SET name = EXCLUDED.name,
                        match_score = EXCLUDED.match_score,
                        country = EXCLUDED.country,
                        entity_count = EXCLUDED.entity_count,
                        updated_at = now()
                """,
                supplierId, r.getFamilyId(), r.getFamilyName(),
                r.getMatchScore(), r.getHeadquartersCountry(), r.getEntityCount());
        }
    }

    private List<EntityResult> fetchEntityResults(EntitySearchRequest req) {
        try {
            return Optional.ofNullable(erClient.searchEntities(req))
                    .map(EntitySearchResponse::getQueryResponses)
                    .map(Page::getContent)
                    .orElse(Collections.emptyList());
        } catch (Exception e) {
            log.error("Entity search failed for request: {}", e.getMessage());
            return Collections.emptyList();
        }
    }

    private List<FamilyResult> fetchFamilyResults(FamilySearchRequest req) {
        try {
            return Optional.ofNullable(erClient.searchFamilies(req))
                    .map(FamilySearchResponse::getQueryResponses)
                    .map(Page::getContent)
                    .orElse(Collections.emptyList());
        } catch (Exception e) {
            log.error("Family search failed for request: {}", e.getMessage());
            return Collections.emptyList();
        }
    }
}