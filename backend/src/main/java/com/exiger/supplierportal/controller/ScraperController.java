package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.scraper.CrawlResult;
import com.exiger.supplierportal.dto.scraper.ParsedPageDetails;
import com.exiger.supplierportal.dto.scraper.ScrapedPageResult;
import com.exiger.supplierportal.dto.scraper.WebsiteScrapeResult;
import com.exiger.supplierportal.service.WebScrapingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST endpoint for testing the web scraper.
 * Scrapes a URL and returns extracted links; optionally saves to the database.
 * Serves an HTML demo page at /api/scrape/demo.
 */
@Tag(name = "Scraper", description = "Web scraping - fetch page and extract links")
@RestController
@RequestMapping("/api/scrape")
@RequiredArgsConstructor
public class ScraperController {

    private final WebScrapingService webScrapingService;

    @Operation(summary = "Scrape a URL", description = "Fetches the page and returns extracted links. Use save=true to persist to the database.")
    @GetMapping
    public ResponseEntity<ScrapedPageResult> scrape(
            @RequestParam @Parameter(description = "Absolute URL to scrape", example = "https://www.gsmwinc.com/") String url,
            @RequestParam(required = false, defaultValue = "false") @Parameter(description = "If true, save result to database") boolean save) {
        ScrapedPageResult result = save
                ? webScrapingService.scrapePageAndSave(url)
                : webScrapingService.scrapePage(url);
        return ResponseEntity.ok(result);
    }

    @Operation(summary = "Scrape website", description = "Crawls from start URL (same-host only) up to limit pages; for each page returns parsed details and links. Use save=true to persist to the database.")
    @GetMapping("/website")
    public ResponseEntity<WebsiteScrapeResult> scrapeWebsite(
            @RequestParam @Parameter(description = "Absolute URL to start from", example = "https://www.gsmwinc.com/") String url,
            @RequestParam(required = false, defaultValue = "50") @Parameter(description = "Max pages to visit (1-100)") int limit,
            @RequestParam(required = false, defaultValue = "false") @Parameter(description = "If true, save each page and its links to database") boolean save) {
        WebsiteScrapeResult result = save
                ? webScrapingService.scrapeWebsiteAndSave(url, limit)
                : webScrapingService.scrapeWebsite(url, limit);
        return ResponseEntity.ok(result);
    }

    @Operation(summary = "Parse page details", description = "Fetches the page and returns basic parsed details: title, meta description, h1/h2 headings, content snippet.")
    @GetMapping("/parse")
    public ResponseEntity<ParsedPageDetails> parse(
            @RequestParam @Parameter(description = "Absolute URL to parse", example = "https://www.gsmwinc.com/") String url) {
        ParsedPageDetails details = webScrapingService.parsePageDetails(url);
        return ResponseEntity.ok(details);
    }

    @Operation(summary = "Crawl recursively", description = "Starts at the given URL and follows same-host links up to maxDepth. Use save=true to persist each page to the database.")
    @GetMapping("/crawl")
    public ResponseEntity<CrawlResult> crawl(
            @RequestParam @Parameter(description = "Absolute URL to start from", example = "https://www.gsmwinc.com/") String url,
            @RequestParam(required = false, defaultValue = "1") @Parameter(description = "Max depth (0 = start page only, 1 = start + its links)") int maxDepth,
            @RequestParam(required = false, defaultValue = "false") @Parameter(description = "If true, save each visited page to database") boolean save) {
        CrawlResult result = save
                ? webScrapingService.crawlAndSave(url, maxDepth)
                : webScrapingService.crawl(url, maxDepth);
        return ResponseEntity.ok(result);
    }

    /**
     * Serves a self-contained HTML demo page: form to enter a URL and optional save-to-DB,
     * then displays scraped links in a table. No frontend app required.
     */
    @GetMapping(value = "/demo", produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<String> demoPage() {
        String html = """
            <!DOCTYPE html>
            <html lang="en">
            <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1">
              <title>Web Scraper Demo</title>
              <style>
                * { box-sizing: border-box; }
                body { font-family: system-ui, sans-serif; max-width: 900px; margin: 0 auto; padding: 2rem; background: #f5f5f5; }
                h1 { margin: 0 0 0.5rem; font-size: 1.75rem; }
                .subtitle { color: #666; margin-bottom: 1.5rem; }
                .card { background: #fff; border-radius: 8px; padding: 1.5rem; margin-bottom: 1.5rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
                label { display: block; font-weight: 500; margin-bottom: 0.35rem; }
                input[type="url"] { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #ccc; border-radius: 6px; font-size: 0.95rem; }
                .row { display: flex; align-items: center; gap: 0.5rem; margin: 1rem 0; }
                button { padding: 0.5rem 1rem; background: #2563eb; color: #fff; border: none; border-radius: 6px; font-weight: 500; cursor: pointer; }
                button:hover { background: #1d4ed8; }
                button:disabled { opacity: 0.6; cursor: not-allowed; }
                .error { background: #fef2f2; color: #b91c1c; padding: 1rem; border-radius: 6px; margin-bottom: 1rem; }
                .result-title { font-size: 1.25rem; font-weight: 600; margin-bottom: 0.25rem; }
                .result-url { font-size: 0.875rem; color: #2563eb; }
                .result-url a { color: #2563eb; }
                .count { color: #666; font-size: 0.875rem; margin-bottom: 0.75rem; }
                table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
                th, td { text-align: left; padding: 0.5rem 0.75rem; border-bottom: 1px solid #eee; }
                th { font-weight: 600; background: #f9fafb; }
                td a { color: #2563eb; word-break: break-all; }
                .badge { display: inline-block; padding: 0.2rem 0.5rem; border-radius: 9999px; font-size: 0.75rem; }
                .badge-yes { background: #dcfce7; color: #166534; }
                .badge-no { background: #f3f4f6; color: #6b7280; }
              </style>
            </head>
            <body>
              <h1>Web Scraper Demo</h1>
              <p class="subtitle">Enter a URL to fetch the page and extract important links (same-host, non-static).</p>
              <div class="card">
                <form id="form">
                  <label for="url">URL</label>
                  <input type="url" id="url" name="url" value="https://www.gsmwinc.com/" required>
                  <div class="row">
                    <input type="checkbox" id="save" name="save">
                    <label for="save" style="margin:0">Save result to database</label>
                  </div>
                  <button type="submit" id="btn">Scrape</button>
                </form>
              </div>
              <div id="error" class="error" style="display:none"></div>
              <div id="result" class="card" style="display:none">
                <div class="result-title" id="pageTitle"></div>
                <div class="result-url" id="pageUrl"></div>
                <div class="count" id="count"></div>
                <div style="overflow-x:auto">
                  <table>
                    <thead><tr><th>URL</th><th>Link text</th><th>Same host</th></tr></thead>
                    <tbody id="links"></tbody>
                  </table>
                </div>
              </div>
              <script>
                document.getElementById('form').onsubmit = async function(e) {
                  e.preventDefault();
                  var url = document.getElementById('url').value;
                  var save = document.getElementById('save').checked;
                  var btn = document.getElementById('btn');
                  var errEl = document.getElementById('error');
                  var resEl = document.getElementById('result');
                  errEl.style.display = 'none';
                  resEl.style.display = 'none';
                  btn.disabled = true;
                  btn.textContent = 'Scraping…';
                  try {
                    var r = await fetch('/api/scrape?url=' + encodeURIComponent(url) + '&save=' + save);
                    var data = await r.json();
                    if (!r.ok) {
                      errEl.textContent = data.message || 'Request failed: ' + r.status;
                      errEl.style.display = 'block';
                      return;
                    }
                    document.getElementById('pageTitle').textContent = data.pageTitle || 'Untitled';
                    document.getElementById('pageUrl').innerHTML = '<a href="' + escapeHtml(data.pageUrl) + '" target="_blank" rel="noopener">' + escapeHtml(data.pageUrl) + '</a>';
                    document.getElementById('count').textContent = data.links.length + ' link(s) extracted';
                    var tbody = document.getElementById('links');
                    tbody.innerHTML = '';
                    data.links.forEach(function(link) {
                      var tr = document.createElement('tr');
                      tr.innerHTML = '<td><a href="' + escapeHtml(link.url) + '" target="_blank" rel="noopener">' + escapeHtml(link.url) + '</a></td><td>' + escapeHtml(link.text || '—') + '</td><td><span class="badge ' + (link.sameHost ? 'badge-yes' : 'badge-no') + '">' + (link.sameHost ? 'Yes' : 'No') + '</span></td>';
                      tbody.appendChild(tr);
                    });
                    resEl.style.display = 'block';
                  } catch (err) {
                    errEl.textContent = err.message || 'Request failed';
                    errEl.style.display = 'block';
                  } finally {
                    btn.disabled = false;
                    btn.textContent = 'Scrape';
                  }
                };
                function escapeHtml(s) {
                  if (!s) return '';
                  var d = document.createElement('div');
                  d.textContent = s;
                  return d.innerHTML;
                }
              </script>
            </body>
            </html>
            """;
        return ResponseEntity.ok().contentType(MediaType.TEXT_HTML).body(html);
    }
}
