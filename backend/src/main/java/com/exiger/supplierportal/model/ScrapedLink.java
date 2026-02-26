package com.exiger.supplierportal.model;

import jakarta.persistence.*;
import lombok.Data;

/**
 * Represents a single link extracted from a scraped page.
 */
@Entity
@Data
@Table(name = "scraped_link")
public class ScrapedLink {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "scraped_page_id", nullable = false)
    private ScrapedPage scrapedPage;

    @Column(nullable = false, length = 2048)
    private String url;

    @Column(name = "link_text", length = 1024)
    private String linkText;

    @Column(name = "same_host", nullable = false)
    private boolean sameHost;
}
