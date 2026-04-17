package com.exiger.supplierportal.model;

import jakarta.persistence.*;
import lombok.Data;

/**
 * A link extracted from a scraped page. One row per (page, url); the same URL is not stored
 * twice for the same page (enforced by unique constraint and dedupe in service).
 */
@Entity
@Data
@Table(name = "scraped_link", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"scraped_page_id", "url"})
})
public class ScrapedLink {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "scraped_page_id", nullable = false)
    private ScrapedPage scrapedPage;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String url;

    @Column(name = "link_text", columnDefinition = "TEXT")
    private String linkText;

    @Column(name = "same_host", nullable = false)
    private boolean sameHost;
}
