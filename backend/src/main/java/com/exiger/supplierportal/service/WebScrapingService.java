package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.scraper.CrawlResult;
import com.exiger.supplierportal.dto.scraper.ExtractedLink;
import com.exiger.supplierportal.dto.scraper.ParsedPageDetails;
import com.exiger.supplierportal.dto.scraper.ScrapedPageResult;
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
    /** Maximum allowed crawl depth (0 = start page only, 1 = start + its links, etc.). */
    private static final int MAX_CRAWL_DEPTH_LIMIT = 10;
    /** Cap on total pages visited in one crawl to avoid runaway. */
    private static final int MAX_PAGES_TO_VISIT = 100;
    /** Delay between requests during crawl (ms) to be polite to servers. */
    private static final int CRAWL_DELAY_MS = 300;
    /** Max length for content snippet when parsing page details. */
    private static final int CONTENT_SNIPPET_MAX_LENGTH = 500;
    /** Default max pages to visit in one website scrape. */
    private static final int DEFAULT_WEBSITE_PAGE_LIMIT = 50;

    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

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
     * Recursively crawls starting from the given URL up to the given depth.
     * Only same-host links are followed; each URL is visited at most once.
     *
     * @param startUrl absolute URL to start from
     * @param maxDepth maximum depth (0 = start page only, 1 = start page + its same-host links, etc.)
     * @return crawl result with one entry per page visited
     * @throws WebScrapingException if start URL is invalid or maxDepth is out of range
     */
    public CrawlResult crawl(String startUrl, int maxDepth) {
        validateUrl(startUrl);
        validateCrawlDepth(maxDepth);
        String startHost = getHost(startUrl);
        if (startHost == null) {
            throw new WebScrapingException("Could not determine host for URL: " + startUrl);
        }

        List<ScrapedPageResult> pages = new ArrayList<>();
        Set<String> visited = new HashSet<>();
        Set<String> scheduled = new HashSet<>();
        Queue<CrawlJob> queue = new ArrayDeque<>();
        String startNorm = normalizeForDedup(startUrl);
        queue.add(new CrawlJob(startUrl, 0));
        scheduled.add(startNorm);

        while (!queue.isEmpty() && pages.size() < MAX_PAGES_TO_VISIT) {
            CrawlJob job = queue.poll();
            String normalized = normalizeForDedup(job.url);
            if (visited.contains(normalized)) {
                continue;
            }
            visited.add(normalized);

            ScrapedPageResult pageResult;
            try {
                Document doc = fetchHtml(job.url);
                String baseUrl = doc.baseUri();
                String pageHost = getHost(baseUrl);
                if (pageHost == null || !pageHost.equalsIgnoreCase(startHost)) {
                    continue;
                }
                List<ExtractedLink> links = extractImportantLinks(doc, baseUrl, true, MAX_LINKS_DEFAULT);
                pageResult = ScrapedPageResult.builder()
                    .pageUrl(baseUrl)
                    .pageTitle(doc.title() != null ? doc.title() : "")
                    .links(links)
                    .build();
            } catch (WebScrapingException e) {
                continue;
            }

            pages.add(pageResult);

            if (pages.size() > 1 && CRAWL_DELAY_MS > 0) {
                try {
                    TimeUnit.MILLISECONDS.sleep(CRAWL_DELAY_MS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    throw new WebScrapingException("Crawl interrupted", e);
                }
            }

            if (job.depth < maxDepth) {
                for (ExtractedLink link : pageResult.getLinks()) {
                    if (!link.isSameHost()) {
                        continue;
                    }
                    String linkUrl = link.getUrl();
                    String linkHost = getHost(linkUrl);
                    if (linkHost == null || !linkHost.equalsIgnoreCase(startHost)) {
                        continue;
                    }
                    String normLink = normalizeForDedup(linkUrl);
                    if (!scheduled.contains(normLink)) {
                        scheduled.add(normLink);
                        queue.add(new CrawlJob(linkUrl, job.depth + 1));
                    }
                }
            }
        }

        return CrawlResult.builder()
            .maxDepth(maxDepth)
            .totalPagesVisited(pages.size())
            .pages(pages)
            .build();
    }

    /**
     * Recursively crawls from the start URL up to maxDepth (same-host only), then persists
     * each visited page and its links to the database. Uses a short delay between requests.
     */
    @Transactional
    public CrawlResult crawlAndSave(String startUrl, int maxDepth) {
        CrawlResult result = crawl(startUrl, maxDepth);
        for (ScrapedPageResult page : result.getPages()) {
            ScrapedPage entity = new ScrapedPage();
            entity.setPageUrl(page.getPageUrl());
            entity.setPageTitle(page.getPageTitle());
            entity.setScrapedAt(Instant.now());
            for (ExtractedLink link : page.getLinks()) {
                ScrapedLink linkEntity = new ScrapedLink();
                linkEntity.setScrapedPage(entity);
                linkEntity.setUrl(link.getUrl());
                linkEntity.setLinkText(link.getText());
                linkEntity.setSameHost(link.isSameHost());
                entity.getLinks().add(linkEntity);
            }
            scrapedPageRepository.save(entity);
        }
        return result;
    }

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
                continue;
            }
            String baseUrl = doc.baseUri();
            String pageHost = getHost(baseUrl);
            if (pageHost == null || !pageHost.equalsIgnoreCase(startHost)) {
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
                if (linkHost == null || !linkHost.equalsIgnoreCase(startHost)) {
                    continue;
                }
                String normLink = normalizeForDedup(linkUrl);
                if (!scheduled.contains(normLink)) {
                    scheduled.add(normLink);
                    queue.add(linkUrl);
                }
            }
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
            entity.setPageTitle(page.getTitle());
            entity.setMetaDescription(page.getMetaDescription());
            entity.setContentSnippet(page.getContentSnippet());
            entity.setH1HeadingsJson(listToJson(page.getH1Headings()));
            entity.setH2HeadingsJson(listToJson(page.getH2Headings()));
            entity.setScrapedAt(Instant.now());
            for (ExtractedLink link : page.getLinks()) {
                ScrapedLink linkEntity = new ScrapedLink();
                linkEntity.setScrapedPage(entity);
                linkEntity.setUrl(link.getUrl());
                linkEntity.setLinkText(link.getText());
                linkEntity.setSameHost(link.isSameHost());
                entity.getLinks().add(linkEntity);
            }
            scrapedPageRepository.save(entity);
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
        String contentSnippet = extractContentSnippet(doc);
        return ScrapedPageWithDetails.builder()
            .pageUrl(pageUrl)
            .title(title)
            .metaDescription(metaDescription)
            .h1Headings(h1List != null ? h1List : List.of())
            .h2Headings(h2List != null ? h2List : List.of())
            .contentSnippet(contentSnippet)
            .links(links != null ? links : List.of())
            .build();
    }

    private void validateCrawlDepth(int maxDepth) {
        if (maxDepth < 0 || maxDepth > MAX_CRAWL_DEPTH_LIMIT) {
            throw new WebScrapingException(
                "maxDepth must be between 0 and " + MAX_CRAWL_DEPTH_LIMIT + ", got: " + maxDepth);
        }
    }

    private static final class CrawlJob {
        final String url;
        final int depth;

        CrawlJob(String url, int depth) {
            this.url = url;
            this.depth = depth;
        }
    }

    /**
     * Fetches a page and parses basic details: title, meta description, h1/h2 headings, content snippet.
     *
     * @param urlString absolute URL to fetch
     * @return parsed page details
     * @throws WebScrapingException if URL is invalid or fetch fails
     */
    public ParsedPageDetails parsePageDetails(String urlString) {
        validateUrl(urlString);
        Document doc = fetchHtml(urlString);
        String pageUrl = doc.baseUri();
        String title = doc.title();
        if (title == null) {
            title = "";
        }
        String metaDescription = doc.select("meta[name=description]").attr("content").trim();
        List<String> h1List = doc.select("h1").eachText();
        List<String> h2List = doc.select("h2").eachText();
        String bodyText = extractContentSnippet(doc);
        return ParsedPageDetails.builder()
            .pageUrl(pageUrl)
            .title(title)
            .metaDescription(metaDescription)
            .h1Headings(h1List != null ? h1List : List.of())
            .h2Headings(h2List != null ? h2List : List.of())
            .contentSnippet(bodyText)
            .build();
    }

    /**
     * Prefer main content (main, article, [role=main]) for snippet so we don't get 500 chars of nav/menu.
     * Falls back to body if none found or too short.
     */
    private String extractContentSnippet(Document doc) {
        if (doc.body() == null) {
            return "";
        }
        Element main = doc.selectFirst("main, article, [role='main'], #content, .content, .main-content");
        String text = main != null ? main.text() : doc.body().text();
        text = text.replaceAll("\\s+", " ").trim();
        if (text.length() > CONTENT_SNIPPET_MAX_LENGTH) {
            text = text.substring(0, CONTENT_SNIPPET_MAX_LENGTH) + "...";
        }
        return text;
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
