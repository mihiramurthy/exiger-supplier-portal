package com.exiger.supplierportal.service.llm;

import com.exiger.supplierportal.dto.scraper.ScrapedPageWithDetails;
import com.exiger.supplierportal.dto.scraper.WebsiteScrapeResult;

import java.util.Locale;
import java.util.Set;

/**
 * Derives a best-effort company name from the first scraped page {@code <title>} for entity-resolution search.
 * <p>
 * Many sites use {@code SEO keywords | … - Actual Company Name}; taking only the text before the first {@code |}
 * often yields generic phrases. This extractor prefers the segment after the last hyphen-style separator
 * ({@code -}, en dash, em dash) when it looks like a real name, otherwise the left segment before the first pipe,
 * then the full title.
 */
public final class LegalNameFromScrapeExtractor {

    private static final String[] HYPHEN_SEPARATORS = {" - ", " – ", " — "};
    private static final String PIPE = " | ";

    private static final Set<String> GENERIC_TITLE_TAILS = Set.of(
        "home", "homepage", "page", "pages", "welcome", "login", "log in", "signup", "sign up",
        "search", "site", "contact", "contact us", "about", "about us", "news", "blog", "shop", "store"
    );

    private LegalNameFromScrapeExtractor() {}

    public static String extractPrimaryCompanyName(WebsiteScrapeResult scrape) {
        if (scrape == null || scrape.getPages() == null || scrape.getPages().isEmpty()) {
            return null;
        }
        ScrapedPageWithDetails first = scrape.getPages().get(0);
        return extractCompanyNameFromPageTitle(first != null ? first.getTitle() : null);
    }

    /**
     * Exposed for tests and reuse; normalizes HTML entities and applies title heuristics.
     */
    public static String extractCompanyNameFromPageTitle(String rawTitle) {
        if (rawTitle == null) {
            return null;
        }
        String title = normalizeTitle(rawTitle);
        if (title.isEmpty()) {
            return null;
        }

        int[] sep = lastHyphenStyleSeparator(title);
        if (sep[0] >= 0) {
            String tail = title.substring(sep[0] + sep[1]).trim();
            String head = title.substring(0, sep[0]).trim();
            if (isPlausibleCompanyName(tail) && !isGenericTitleTail(tail)) {
                return tail;
            }
            if (isPlausibleCompanyName(head) && !isGenericTitleTail(head)) {
                return stripPipeSuffixForEntitySearch(head);
            }
        }

        int pipe = title.indexOf(PIPE);
        if (pipe > 0) {
            String left = title.substring(0, pipe).trim();
            if (isPlausibleCompanyName(left) && !isGenericTitleTail(left)) {
                return left;
            }
        }

        if (isPlausibleCompanyName(title)) {
            return title;
        }
        return null;
    }

    static String normalizeTitle(String raw) {
        String s = raw.trim();
        if (s.isEmpty()) {
            return "";
        }
        s = decodeBasicHtmlEntities(s);
        s = s.replaceAll("\\s+", " ").trim();
        return s;
    }

    /**
     * @return {@code [startIndex, length]} of the rightmost hyphen-style separator, or {@code [-1, 0]} if none
     */
    static int[] lastHyphenStyleSeparator(String title) {
        int bestStart = -1;
        int bestLen = 0;
        for (String sep : HYPHEN_SEPARATORS) {
            int idx = title.lastIndexOf(sep);
            if (idx > bestStart) {
                bestStart = idx;
                bestLen = sep.length();
            }
        }
        return new int[] {bestStart, bestLen};
    }

    static boolean isGenericTitleTail(String segment) {
        String key = segment.toLowerCase(Locale.ROOT).trim();
        if (GENERIC_TITLE_TAILS.contains(key)) {
            return true;
        }
        return key.length() <= 10 && (key.equals("us") || key.equals("uk") || key.equals("usa"));
    }

    static boolean isPlausibleCompanyName(String s) {
        if (s == null) {
            return false;
        }
        String t = s.trim();
        return t.length() >= 2;
    }

    /**
     * When the part before the last hyphen still contains {@code |}, use the left brand segment (e.g. {@code Brand | Page - Home} → {@code Brand}).
     */
    static String stripPipeSuffixForEntitySearch(String head) {
        int p = head.indexOf(PIPE);
        if (p > 0) {
            String left = head.substring(0, p).trim();
            if (isPlausibleCompanyName(left) && !isGenericTitleTail(left)) {
                return left;
            }
        }
        return head;
    }

    static String decodeBasicHtmlEntities(String s) {
        String out = s;
        out = out.replace("&amp;", "&");
        out = out.replace("&lt;", "<");
        out = out.replace("&gt;", ">");
        out = out.replace("&quot;", "\"");
        out = out.replace("&#39;", "'");
        out = out.replace("&apos;", "'");
        out = out.replace("&nbsp;", " ");
        return out;
    }
}
