package com.exiger.supplierportal.model;

import jakarta.persistence.*;
import lombok.Data;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * A scraped supplier (or other) webpage. Used to capture full details about a supplier site
 * for due diligence: full main content, meta, headings, and outbound links. All content is
 * stored in full (no truncation) in content_full; content_snippet is for display only.
 */
@Entity
@Data
@Table(name = "scraped_page")
public class ScrapedPage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "page_url", nullable = false, length = 2048)
    private String pageUrl;

    @Column(name = "page_title", length = 1024)
    private String pageTitle;

    @Column(name = "meta_description", length = 2048)
    private String metaDescription;

    /** Truncated for display/API (e.g. first 500 chars + "..."). */
    @Column(name = "content_snippet", columnDefinition = "TEXT")
    private String contentSnippet;

    /** Full main-content text (no truncation). */
    @Column(name = "content_full", columnDefinition = "TEXT")
    private String contentFull;

    @Column(name = "h1_headings", columnDefinition = "TEXT")
    private String h1HeadingsJson;

    @Column(name = "h2_headings", columnDefinition = "TEXT")
    private String h2HeadingsJson;

    @Column(name = "scraped_at", nullable = false)
    private Instant scrapedAt;

    @OneToMany(mappedBy = "scrapedPage", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ScrapedLink> links = new ArrayList<>();
}
