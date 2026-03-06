package com.exiger.supplierportal.model;

import jakarta.persistence.*;
import lombok.Data;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Represents a single page that was scraped.
 * Stores page URL, title, when it was scraped, and the extracted links.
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

    @Column(name = "content_snippet", columnDefinition = "TEXT")
    private String contentSnippet;

    @Column(name = "h1_headings", columnDefinition = "TEXT")
    private String h1HeadingsJson;

    @Column(name = "h2_headings", columnDefinition = "TEXT")
    private String h2HeadingsJson;

    @Column(name = "scraped_at", nullable = false)
    private Instant scrapedAt;

    @OneToMany(mappedBy = "scrapedPage", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ScrapedLink> links = new ArrayList<>();
}
