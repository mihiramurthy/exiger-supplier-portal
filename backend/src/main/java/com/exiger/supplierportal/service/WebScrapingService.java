package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.scraper.ExtractedLink;
import com.exiger.supplierportal.dto.scraper.ScrapedPageWithDetails;
import com.exiger.supplierportal.dto.scraper.WebsiteScrapeResult;
import com.exiger.supplierportal.exception.WebScrapingException;
import com.exiger.supplierportal.model.ScrapedLink;
import com.exiger.supplierportal.model.ScrapedPage;
import com.exiger.supplierportal.repository.ScrapedPageRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.net.URI;
import java.net.URL;
import java.util.ArrayDeque;
import java.util.concurrent.TimeUnit;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Queue;
import java.util.Set;

/**
 * Web scraper for supplier (and other) websites. Used to gather full page details for
 * due diligence: crawls same-host pages, extracts full main content (stored in full in DB),
 * meta description, headings, and links. No truncation of stored content; snippet is for
 * API/display only. Uniqueness: each URL is visited at most once per run; each link is
 * stored at most once per page (deduped by normalized URL and DB unique constraint).
 */
@Service
public class WebScrapingService {

    @Autowired
    private ScrapedPageRepository scrapedPageRepository;

    private static final int READ_TIMEOUT_MS = 15_000;
    private static final String USER_AGENT = "Mozilla/5.0 (compatible; ExigerSupplierPortal/1.0; +https://www.exiger.com/)";
    private static final int MAX_LINKS_DEFAULT = 500;
    /** Cap on total pages visited in one website scrape. */
    private static final int MAX_PAGES_TO_VISIT = 100;
    /** Delay between requests (ms) to be polite to servers. */
    private static final int CRAWL_DELAY_MS = 300;
    /** Max length for content snippet. */
    private static final int CONTENT_SNIPPET_MAX_LENGTH = 500;

    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

    /** File extensions typically used for static/binary assets; links with these are excluded. */
    private static final Set<String> STATIC_EXTENSIONS = Set.of(
        "pdf", "jpg", "jpeg", "png", "gif", "ico", "webp", "svg", "bmp",
        "css", "js", "mjs", "woff", "woff2", "ttf", "otf", "eot",
        "mp4", "webm", "mp3", "wav", "ogg", "avi", "mov",
        "zip", "tar", "gz", "rar", "7z", "exe", "dmg", "apk"
    );

    /**
     * Scrapes a website from a start URL: crawls same-host links up to a page limit, and for each
     * page extracts both links and parsed details (title, meta, headings, snippet). Single unified flow.
     *
     * @param startUrl  absolute URL to start from
     * @param pageLimit max number of pages to visit (1 to MAX_PAGES_TO_VISIT)
     * @return result with one entry per visited page (details + links)
     */
    public WebsiteScrapeResult scrapeWebsite(String startUrl, int pageLimit) {
        validateUrl(startUrl);
        validatePageLimit(pageLimit);
        String startHost = getHost(startUrl);
        if (startHost == null) {
            throw new WebScrapingException("Could not determine host for URL: " + startUrl);
        }

        List<ScrapedPageWithDetails> pages = new ArrayList<>();
        Set<String> visited = new HashSet<>();
        Set<String> scheduled = new HashSet<>();
        Queue<String> queue = new ArrayDeque<>();
        String startNorm = normalizeForDedup(startUrl);
        queue.add(startUrl);
        scheduled.add(startNorm);
        WebScrapingException firstFetchFailure = null;

        while (!queue.isEmpty() && pages.size() < pageLimit) {
            String url = queue.poll();
            String normalized = normalizeForDedup(url);
            if (visited.contains(normalized)) {
                continue;
            }
            visited.add(normalized);

            Document doc;
            try {
                doc = fetchHtml(url);
            } catch (WebScrapingException e) {
                if (firstFetchFailure == null && normalized.equals(startNorm)) {
                    firstFetchFailure = e;
                }
                continue;
            }
            String baseUrl = doc.baseUri();
            String pageHost = getHost(baseUrl);
            if (pageHost == null || !sameSiteHost(pageHost, startHost)) {
                continue;
            }

            List<ExtractedLink> links = extractImportantLinks(doc, baseUrl, true, MAX_LINKS_DEFAULT);
            ScrapedPageWithDetails pageWithDetails = buildPageWithDetails(doc, links);
            pages.add(pageWithDetails);

            if (pages.size() > 1 && CRAWL_DELAY_MS > 0) {
                try {
                    TimeUnit.MILLISECONDS.sleep(CRAWL_DELAY_MS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    throw new WebScrapingException("Scrape interrupted", e);
                }
            }

            for (ExtractedLink link : links) {
                if (!link.isSameHost()) {
                    continue;
                }
                String linkUrl = link.getUrl();
                String linkHost = getHost(linkUrl);
                if (linkHost == null || !sameSiteHost(linkHost, startHost)) {
                    continue;
                }
                String normLink = normalizeForDedup(linkUrl);
                if (!scheduled.contains(normLink)) {
                    scheduled.add(normLink);
                    queue.add(linkUrl);
                }
            }
        }

        if (pages.isEmpty()) {
            if (firstFetchFailure != null) {
                throw firstFetchFailure;
            }
            throw new WebScrapingException("Failed to scrape any pages from start URL: " + startUrl);
        }

        return WebsiteScrapeResult.builder()
            .totalPagesVisited(pages.size())
            .pages(pages)
            .build();
    }

    /**
     * Scrapes the website from the start URL (same as scrapeWebsite) and persists each page
     * and its links to the database, including parsed fields (meta description, snippet, headings).
     */
    @Transactional
    public WebsiteScrapeResult scrapeWebsiteAndSave(String startUrl, int pageLimit) {
        WebsiteScrapeResult result = scrapeWebsite(startUrl, pageLimit);
        for (ScrapedPageWithDetails page : result.getPages()) {
            ScrapedPage entity = new ScrapedPage();
            entity.setPageUrl(page.getPageUrl());
            entity.setPageTitle(page.getTitle() != null ? page.getTitle() : "");
            entity.setMetaDescription(page.getMetaDescription() != null ? page.getMetaDescription() : "");
            entity.setContentSnippet(page.getContentSnippet() != null ? page.getContentSnippet() : "");
            entity.setContentFull(page.getContentFull() != null ? page.getContentFull() : "");
            entity.setH1HeadingsJson(listToJson(page.getH1Headings()));
            entity.setH2HeadingsJson(listToJson(page.getH2Headings()));
            entity.setScrapedAt(Instant.now());
            Set<String> seenLinkUrls = new HashSet<>();
            for (ExtractedLink link : page.getLinks()) {
                String normUrl = normalizeForDedup(link.getUrl());
                if (seenLinkUrls.contains(normUrl)) {
                    continue;
                }
                seenLinkUrls.add(normUrl);
                ScrapedLink linkEntity = new ScrapedLink();
                linkEntity.setScrapedPage(entity);
                linkEntity.setUrl(link.getUrl());
                linkEntity.setLinkText(link.getText() != null ? link.getText() : "");
                linkEntity.setSameHost(link.isSameHost());
                entity.getLinks().add(linkEntity);
            }
            try {
                scrapedPageRepository.save(entity);
            } catch (DataIntegrityViolationException e) {
                throw new WebScrapingException(
                    "Failed to save scraped page for URL: " + page.getPageUrl()
                        + ". The database schema may still be using outdated column sizes for scraped content.",
                    e);
            }
        }
        return result;
    }

    private static String listToJson(List<String> list) {
        if (list == null || list.isEmpty()) {
            return "[]";
        }
        try {
            return OBJECT_MAPPER.writeValueAsString(list);
        } catch (JsonProcessingException e) {
            return "[]";
        }
    }

    private void validatePageLimit(int pageLimit) {
        if (pageLimit < 1 || pageLimit > MAX_PAGES_TO_VISIT) {
            throw new WebScrapingException(
                "pageLimit must be between 1 and " + MAX_PAGES_TO_VISIT + ", got: " + pageLimit);
        }
    }

    private ScrapedPageWithDetails buildPageWithDetails(Document doc, List<ExtractedLink> links) {
        String pageUrl = doc.baseUri();
        String title = doc.title();
        if (title == null) {
            title = "";
        }
        String metaDescription = doc.select("meta[name=description]").attr("content").trim();
        List<String> h1List = doc.select("h1").eachText();
        List<String> h2List = doc.select("h2").eachText();
        String contentFull = extractFullContent(doc);
        String contentSnippet = contentFull.length() > CONTENT_SNIPPET_MAX_LENGTH
            ? contentFull.substring(0, CONTENT_SNIPPET_MAX_LENGTH) + "..."
            : contentFull;
        return ScrapedPageWithDetails.builder()
            .pageUrl(pageUrl)
            .title(title)
            .metaDescription(metaDescription)
            .h1Headings(h1List != null ? h1List : List.of())
            .h2Headings(h2List != null ? h2List : List.of())
            .contentSnippet(contentSnippet)
            .contentFull(contentFull)
            .links(links != null ? links : List.of())
            .build();
    }

    /**
     * Full main-content text (no truncation). Used for DB storage.
     */
    private String extractFullContent(Document doc) {
        if (doc.body() == null) {
            return "";
        }
        Element main = doc.selectFirst("main, article, [role='main'], #content, .content, .main-content");
        String text = main != null ? main.text() : doc.body().text();
        return text.replaceAll("\\s+", " ").trim();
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
            String wwwVariant = toWwwVariant(urlString);
            if (wwwVariant != null) {
                try {
                    return Jsoup.connect(wwwVariant)
                        .userAgent(USER_AGENT)
                        .timeout(READ_TIMEOUT_MS)
                        .followRedirects(true)
                        .get();
                } catch (Exception ignored) {
                    // Fall through and report the original URL failure.
                }
            }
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

    static String toWwwVariant(String urlString) {
        try {
            URI uri = URI.create(urlString.trim());
            String host = uri.getHost();
            if (host == null || host.isBlank() || host.startsWith("www.")) {
                return null;
            }
            String path = uri.getRawPath();
            if (path != null && !path.isBlank() && !"/".equals(path)) {
                return null;
            }

            URI wwwUri = new URI(
                uri.getScheme(),
                uri.getUserInfo(),
                "www." + host,
                uri.getPort(),
                uri.getPath(),
                uri.getQuery(),
                uri.getFragment());
            return wwwUri.toString();
        } catch (Exception e) {
            return null;
        }
    }

    static boolean sameSiteHost(String leftHost, String rightHost) {
        String left = canonicalHost(leftHost);
        String right = canonicalHost(rightHost);
        return left != null && right != null && left.equalsIgnoreCase(right);
    }

    private static String canonicalHost(String host) {
        if (host == null || host.isBlank()) {
            return null;
        }
        String normalized = host.trim().toLowerCase(Locale.ROOT);
        return normalized.startsWith("www.") ? normalized.substring(4) : normalized;
    }

    /**
     * Normalizes a URL for deduplication: same host + path (trailing slash and query stripped)
     * so that e.g. https://example.com/about and https://example.com/about/ count as one.
     */
    private static String normalizeForDedup(String url) {
        try {
            URI uri = URI.create(url).normalize();
            String path = uri.getRawPath();
            if (path == null || path.isEmpty()) {
                path = "/";
            } else if (path.length() > 1 && path.endsWith("/")) {
                path = path.substring(0, path.length() - 1);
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
