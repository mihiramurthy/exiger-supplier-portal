package com.exiger.supplierportal.controller;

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
 * Web scraper for supplier (and related) websites. Used to capture full page content and links
 * for supplier details/due diligence. Single flow: crawl + parse; full content stored when save=true.
 */
@Tag(name = "Scraper", description = "Scrape supplier websites: crawl same-host pages, extract full content and links; persist for supplier details")
@RestController
@RequestMapping("/api/scrape")
@RequiredArgsConstructor
public class ScraperController {

    private final WebScrapingService webScrapingService;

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

    /**
     * Serves a self-contained HTML demo: form (URL, limit, save) calls /api/scrape/website and displays all pages with details and links.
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
                body { font-family: system-ui, sans-serif; max-width: 960px; margin: 0 auto; padding: 2rem; background: #f5f5f5; }
                h1 { margin: 0 0 0.5rem; font-size: 1.75rem; }
                .subtitle { color: #666; margin-bottom: 1.5rem; }
                .card { background: #fff; border-radius: 8px; padding: 1.5rem; margin-bottom: 1.5rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
                label { display: block; font-weight: 500; margin-bottom: 0.35rem; }
                input[type="url"], input[type="number"] { padding: 0.5rem 0.75rem; border: 1px solid #ccc; border-radius: 6px; font-size: 0.95rem; }
                input[type="url"] { width: 100%; }
                input[type="number"] { width: 80px; }
                .row { display: flex; align-items: center; gap: 0.5rem; margin: 1rem 0; flex-wrap: wrap; }
                button { padding: 0.5rem 1rem; background: #2563eb; color: #fff; border: none; border-radius: 6px; font-weight: 500; cursor: pointer; }
                button:hover { background: #1d4ed8; }
                button:disabled { opacity: 0.6; cursor: not-allowed; }
                .error { background: #fef2f2; color: #b91c1c; padding: 1rem; border-radius: 6px; margin-bottom: 1rem; }
                .summary { color: #666; font-size: 0.875rem; margin-bottom: 1rem; }
                .page-card { margin-bottom: 1.5rem; border: 1px solid #eee; border-radius: 8px; overflow: hidden; }
                .page-card h3 { margin: 0; padding: 0.75rem 1rem; background: #f9fafb; font-size: 1rem; }
                .page-card h3 a { color: #2563eb; text-decoration: none; }
                .page-card .body { padding: 1rem; }
                .page-card .meta { font-size: 0.875rem; color: #666; margin-bottom: 0.5rem; }
                .page-card .snippet { font-size: 0.875rem; margin: 0.5rem 0; }
                table { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
                th, td { text-align: left; padding: 0.4rem 0.6rem; border-bottom: 1px solid #eee; }
                th { font-weight: 600; background: #f9fafb; }
                td a { color: #2563eb; word-break: break-all; }
              </style>
            </head>
            <body>
              <h1>Web Scraper Demo</h1>
              <p class="subtitle">Enter a start URL and max pages; the scraper crawls the site (same-host) and returns details and links for each page.</p>
              <div class="card">
                <form id="form">
                  <label for="url">Start URL</label>
                  <input type="url" id="url" name="url" value="https://www.gsmwinc.com/" required>
                  <div class="row">
                    <label for="limit" style="margin:0">Max pages</label>
                    <input type="number" id="limit" name="limit" min="1" max="100" value="10">
                    <input type="checkbox" id="save" name="save">
                    <label for="save" style="margin:0">Save to database</label>
                  </div>
                  <button type="submit" id="btn">Scrape website</button>
                </form>
              </div>
              <div id="error" class="error" style="display:none"></div>
              <div id="result" style="display:none">
                <div class="summary" id="summary"></div>
                <div id="pages"></div>
              </div>
              <script>
                document.getElementById('form').onsubmit = async function(e) {
                  e.preventDefault();
                  var url = document.getElementById('url').value;
                  var limit = parseInt(document.getElementById('limit').value, 10) || 10;
                  var save = document.getElementById('save').checked;
                  var btn = document.getElementById('btn');
                  var errEl = document.getElementById('error');
                  var resEl = document.getElementById('result');
                  errEl.style.display = 'none';
                  resEl.style.display = 'none';
                  btn.disabled = true;
                  btn.textContent = 'Scraping…';
                  try {
                    var r = await fetch('/api/scrape/website?url=' + encodeURIComponent(url) + '&limit=' + limit + '&save=' + save);
                    var data = await r.json();
                    if (!r.ok) {
                      errEl.textContent = data.message || 'Request failed: ' + r.status;
                      errEl.style.display = 'block';
                      return;
                    }
                    document.getElementById('summary').textContent = data.totalPagesVisited + ' page(s) scraped.';
                    var container = document.getElementById('pages');
                    container.innerHTML = '';
                    (data.pages || []).forEach(function(page, i) {
                      var card = document.createElement('div');
                      card.className = 'page-card card';
                      var linksRows = (page.links || []).slice(0, 15).map(function(link) {
                        return '<tr><td><a href="' + escapeHtml(link.url) + '" target="_blank" rel="noopener">' + escapeHtml(link.url) + '</a></td><td>' + escapeHtml(link.text || '—') + '</td></tr>';
                      }).join('');
                      if ((page.links || []).length > 15) linksRows += '<tr><td colspan="2">… and ' + ((page.links || []).length - 15) + ' more</td></tr>';
                      card.innerHTML = '<h3><a href="' + escapeHtml(page.pageUrl) + '" target="_blank" rel="noopener">' + escapeHtml(page.title || page.pageUrl) + '</a></h3>' +
                        '<div class="body">' +
                        (page.metaDescription ? '<div class="meta">' + escapeHtml(page.metaDescription) + '</div>' : '') +
                        (page.contentSnippet ? '<div class="snippet">' + escapeHtml(page.contentSnippet) + '</div>' : '') +
                        '<table><thead><tr><th>URL</th><th>Text</th></tr></thead><tbody>' + linksRows + '</tbody></table>' +
                        '</div>';
                      container.appendChild(card);
                    });
                    resEl.style.display = 'block';
                  } catch (err) {
                    errEl.textContent = err.message || 'Request failed';
                    errEl.style.display = 'block';
                  } finally {
                    btn.disabled = false;
                    btn.textContent = 'Scrape website';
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
