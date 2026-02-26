package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.scraper.ExtractedLink;
import com.exiger.supplierportal.dto.scraper.ScrapedPageResult;
import com.exiger.supplierportal.exception.WebScrapingException;
import com.exiger.supplierportal.model.ScrapedLink;
import com.exiger.supplierportal.model.ScrapedPage;
import com.exiger.supplierportal.repository.ScrapedPageRepository;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.net.URI;
import java.net.URL;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Service for fetching web pages and extracting links.
 * Works with any URL: fetches HTML, parses it, and returns important same-host links
 * (excluding static assets and non-http(s) schemes). Can persist results to the database.
 */
@Service
public class WebScrapingService {

    @Autowired
    private ScrapedPageRepository scrapedPageRepository;

    private static final int READ_TIMEOUT_MS = 15_000;
    private static final String USER_AGENT = "Mozilla/5.0 (compatible; ExigerSupplierPortal/1.0; +https://www.exiger.com/)";
    private static final int MAX_LINKS_DEFAULT = 500;

    /** File extensions typically used for static/binary assets; links with these are excluded. */
    private static final Set<String> STATIC_EXTENSIONS = Set.of(
        "pdf", "jpg", "jpeg", "png", "gif", "ico", "webp", "svg", "bmp",
        "css", "js", "mjs", "woff", "woff2", "ttf", "otf", "eot",
        "mp4", "webm", "mp3", "wav", "ogg", "avi", "mov",
        "zip", "tar", "gz", "rar", "7z", "exe", "dmg", "apk"
    );

    /**
     * Fetches the page at the given URL, parses the HTML, and extracts important links.
     * Important links are same-host, non-static (no common asset extensions), and non-empty.
     *
     * @param urlString absolute URL of the page to scrape (e.g. https://www.example.com/)
     * @return scraped page result with title and list of extracted links
     * @throws WebScrapingException if the URL is invalid, fetch fails, or parsing fails
     */
    public ScrapedPageResult scrapePage(String urlString) {
        return scrapePage(urlString, MAX_LINKS_DEFAULT, true);
    }

    /**
     * Fetches the page at the given URL and extracts links with configurable options.
     *
     * @param urlString    absolute URL of the page to scrape
     * @param maxLinks     maximum number of links to return
     * @param sameHostOnly if true, only links targeting the same host are included
     * @return scraped page result with title and extracted links
     * @throws WebScrapingException if the URL is invalid, fetch fails, or parsing fails
     */
    public ScrapedPageResult scrapePage(String urlString, int maxLinks, boolean sameHostOnly) {
        validateUrl(urlString);
        Document document = fetchHtml(urlString);
        String baseUrl = document.baseUri();
        String pageTitle = document.title();
        List<ExtractedLink> links = extractImportantLinks(document, baseUrl, sameHostOnly, maxLinks);
        return ScrapedPageResult.builder()
            .pageUrl(baseUrl)
            .pageTitle(pageTitle != null ? pageTitle : "")
            .links(links)
            .build();
    }

    /**
     * Fetches the page at the given URL, extracts important links, and persists the result to the database.
     *
     * @param urlString absolute URL of the page to scrape
     * @return scraped page result with title and extracted links (same as in-memory scrape)
     * @throws WebScrapingException if the URL is invalid, fetch fails, or parsing fails
     */
    @Transactional
    public ScrapedPageResult scrapePageAndSave(String urlString) {
        ScrapedPageResult result = scrapePage(urlString);
        ScrapedPage entity = new ScrapedPage();
        entity.setPageUrl(result.getPageUrl());
        entity.setPageTitle(result.getPageTitle());
        entity.setScrapedAt(Instant.now());
        for (ExtractedLink link : result.getLinks()) {
            ScrapedLink linkEntity = new ScrapedLink();
            linkEntity.setScrapedPage(entity);
            linkEntity.setUrl(link.getUrl());
            linkEntity.setLinkText(link.getText());
            linkEntity.setSameHost(link.isSameHost());
            entity.getLinks().add(linkEntity);
        }
        scrapedPageRepository.save(entity);
        return result;
    }

    /**
     * Fetches raw HTML from the given URL using Jsoup.
     *
     * @param urlString absolute URL to fetch
     * @return parsed document
     * @throws WebScrapingException if fetch or parse fails
     */
    public Document fetchHtml(String urlString) {
        try {
            return Jsoup.connect(urlString)
                .userAgent(USER_AGENT)
                .timeout(READ_TIMEOUT_MS)
                .followRedirects(true)
                .get();
        } catch (Exception e) {
            throw new WebScrapingException("Failed to fetch URL: " + urlString + " - " + e.getMessage(), e);
        }
    }

    private void validateUrl(String urlString) {
        if (urlString == null || urlString.isBlank()) {
            throw new WebScrapingException("URL must not be null or blank");
        }
        try {
            URI uri = URI.create(urlString.trim());
            if (!uri.isAbsolute()) {
                throw new WebScrapingException("URL must be absolute: " + urlString);
            }
            String scheme = uri.getScheme();
            if (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme)) {
                throw new WebScrapingException("URL scheme must be http or https: " + urlString);
            }
        } catch (IllegalArgumentException e) {
            throw new WebScrapingException("Invalid URL: " + urlString, e);
        }
    }

    private List<ExtractedLink> extractImportantLinks(Document document, String baseUrl, boolean sameHostOnly, int maxLinks) {
        String baseHost = getHost(baseUrl);
        if (baseHost == null) {
            return List.of();
        }
        Set<String> seen = new LinkedHashSet<>();
        List<ExtractedLink> result = new ArrayList<>();
        Elements anchors = document.select("a[href]");

        for (Element a : anchors) {
            String href = a.attr("href");
            if (href == null || href.isBlank()) {
                continue;
            }
            href = href.trim();
            if (isNonHttpScheme(href)) {
                continue;
            }
            String absoluteUrl = resolveUrl(baseUrl, href);
            if (absoluteUrl == null) {
                continue;
            }
            String normalized = normalizeForDedup(absoluteUrl);
            if (seen.contains(normalized)) {
                continue;
            }
            if (hasStaticExtension(absoluteUrl)) {
                continue;
            }
            String linkHost = getHost(absoluteUrl);
            if (linkHost == null) {
                continue;
            }
            if (sameHostOnly && !linkHost.equalsIgnoreCase(baseHost)) {
                continue;
            }
            seen.add(normalized);
            String text = a.text();
            result.add(ExtractedLink.builder()
                .url(absoluteUrl)
                .text(text != null ? text.trim() : "")
                .sameHost(linkHost.equalsIgnoreCase(baseHost))
                .build());
            if (result.size() >= maxLinks) {
                break;
            }
        }
        return result;
    }

    private static boolean isNonHttpScheme(String href) {
        String lower = href.toLowerCase(Locale.ROOT).trim();
        return lower.startsWith("javascript:") || lower.startsWith("mailto:") || lower.startsWith("tel:")
            || lower.startsWith("data:") || lower.startsWith("#");
    }

    private static String resolveUrl(String baseUrl, String href) {
        try {
            URL base = new URL(baseUrl);
            URL resolved = new URL(base, href);
            String s = resolved.toExternalForm();
            int hash = s.indexOf('#');
            return hash >= 0 ? s.substring(0, hash) : s;
        } catch (Exception e) {
            return null;
        }
    }

    private static String normalizeForDedup(String url) {
        try {
            URI uri = URI.create(url).normalize();
            String path = uri.getRawPath();
            if (path == null || path.isEmpty()) {
                path = "/";
            }
            return (uri.getScheme() + "://" + uri.getHost().toLowerCase(Locale.ROOT) + path).toLowerCase(Locale.ROOT);
        } catch (Exception e) {
            return url.toLowerCase(Locale.ROOT);
        }
    }

    private static String getHost(String url) {
        try {
            URI uri = URI.create(url);
            String host = uri.getHost();
            return host != null ? host.toLowerCase(Locale.ROOT) : null;
        } catch (Exception e) {
            return null;
        }
    }

    private static boolean hasStaticExtension(String url) {
        int q = url.indexOf('?');
        String path = q >= 0 ? url.substring(0, q) : url;
        int lastSlash = path.lastIndexOf('/');
        String lastSegment = lastSlash >= 0 ? path.substring(lastSlash + 1) : path;
        int dot = lastSegment.lastIndexOf('.');
        if (dot <= 0 || dot == lastSegment.length() - 1) {
            return false;
        }
        String ext = lastSegment.substring(dot + 1).toLowerCase(Locale.ROOT);
        return STATIC_EXTENSIONS.contains(ext);
    }
}
