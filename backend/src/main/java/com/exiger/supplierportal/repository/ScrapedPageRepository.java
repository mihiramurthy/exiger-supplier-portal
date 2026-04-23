package com.exiger.supplierportal.repository;

import com.exiger.supplierportal.model.ScrapedPage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for persisting scraped page results and their extracted links.
 */
@Repository
public interface ScrapedPageRepository extends JpaRepository<ScrapedPage, Long> {

    /**
     * Find scraped pages by page URL (exact match).
     */
    List<ScrapedPage> findByPageUrl(String pageUrl);
}
