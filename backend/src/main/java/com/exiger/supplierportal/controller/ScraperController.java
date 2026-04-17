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
            <title>Web Scraper — Supplier Portal</title>
            <link rel="preconnect" href="https://fonts.googleapis.com">
            <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
            <style>
              /* ── Design Tokens (mirrors the app's CSS variables) ── */
              :root {
                --background:       oklch(0.967 0.0029 264.5419);
                --foreground:       oklch(0.3211 0 0);
                --card:             oklch(1 0 0);
                --card-foreground:  oklch(0.3211 0 0);
                --primary:          oklch(0.6393 0.2064 288.3449);
                --primary-foreground: oklch(1 0 0);
                --secondary:        oklch(0.967 0.0029 264.5419);
                --secondary-foreground: oklch(0.4461 0.0263 256.8018);
                --muted:            oklch(0.9846 0.0017 247.8389);
                --muted-foreground: oklch(0.551 0.0234 264.3637);
                --accent:           oklch(0.9514 0.025 236.8242);
                --accent-foreground: oklch(0.3791 0.1378 265.5222);
                --destructive:      oklch(0.6368 0.2078 25.3313);
                --border:           oklch(0.9276 0.0058 264.5313);
                --input:            oklch(0.9276 0.0058 264.5313);
                --ring:             oklch(0.6231 0.188 259.8145);
                --chart-1:          oklch(0.6231 0.188 259.8145);
                --radius:           0.375rem;
                --shadow-sm:        0 0px 4.5px 1.5px hsl(0 0% 0% / 0.04), 0 1px 2px 0.5px hsl(0 0% 0% / 0.04);
                --shadow-md:        0 0px 4.5px 1.5px hsl(0 0% 0% / 0.04), 0 2px 4px 0.5px hsl(0 0% 0% / 0.04);
                --shadow-lg:        0 0px 4.5px 1.5px hsl(0 0% 0% / 0.06), 0 4px 10px 1px hsl(0 0% 0% / 0.06);
              }
          
              *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
          
              body {
                font-family: 'Inter', sans-serif;
                background: var(--background);
                color: var(--foreground);
                min-height: 100vh;
                padding: 2.5rem 1.5rem 4rem;
              }
          
              /* ── Layout ── */
              .page-wrap {
                max-width: 900px;
                margin: 0 auto;
              }
          
              /* ── Header ── */
              .page-header {
                margin-bottom: 2rem;
                border-bottom: 1px solid var(--border);
                padding-bottom: 1.25rem;
                display: flex;
                align-items: flex-start;
                gap: 0.75rem;
              }
              .page-header-icon {
                width: 36px;
                height: 36px;
                border-radius: var(--radius);
                background: var(--primary);
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
                margin-top: 2px;
              }
              .page-header-icon svg { color: var(--primary-foreground); }
              .page-header h1 {
                font-family: 'Source Serif 4', serif;
                font-size: 1.5rem;
                font-weight: 600;
                color: var(--foreground);
                line-height: 1.3;
              }
              .page-header p {
                font-size: 0.8125rem;
                color: var(--muted-foreground);
                margin-top: 0.2rem;
                line-height: 1.5;
              }
          
              /* ── Card ── */
              .card {
                background: var(--card);
                border: 1px solid var(--border);
                border-radius: calc(var(--radius) * 2);
                box-shadow: var(--shadow-sm);
                padding: 1.5rem;
                margin-bottom: 1.5rem;
              }
              .card-title {
                font-size: 0.75rem;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.07em;
                color: var(--muted-foreground);
                margin-bottom: 1rem;
              }
          
              /* ── Form ── */
              .form-grid { display: grid; grid-template-columns: 1fr auto auto; gap: 0.625rem; align-items: end; }
              @media (max-width: 600px) { .form-grid { grid-template-columns: 1fr; } }
          
              .field { display: flex; flex-direction: column; gap: 0.3rem; }
              label {
                font-size: 0.75rem;
                font-weight: 500;
                color: var(--muted-foreground);
              }
              input[type="url"],
              input[type="number"] {
                height: 2.25rem;
                padding: 0 0.75rem;
                border: 1px solid var(--input);
                border-radius: var(--radius);
                background: var(--background);
                font-family: 'Inter', sans-serif;
                font-size: 0.875rem;
                color: var(--foreground);
                outline: none;
                transition: border-color 0.15s, box-shadow 0.15s;
              }
              input[type="url"]:focus,
              input[type="number"]:focus {
                border-color: var(--ring);
                box-shadow: 0 0 0 3px oklch(0.6231 0.188 259.8145 / 0.15);
              }
              input[type="url"] { width: 100%; }
              input[type="number"] { width: 80px; }
          
              .checkbox-row {
                display: flex;
                align-items: center;
                gap: 0.4rem;
                height: 2.25rem;
              }
              input[type="checkbox"] {
                width: 15px; height: 15px;
                accent-color: var(--primary);
                cursor: pointer;
              }
              .checkbox-row label { font-size: 0.8125rem; color: var(--foreground); font-weight: 500; cursor: pointer; }
          
              .btn {
                height: 2.25rem;
                padding: 0 1rem;
                background: var(--primary);
                color: var(--primary-foreground);
                border: none;
                border-radius: var(--radius);
                font-family: 'Inter', sans-serif;
                font-size: 0.875rem;
                font-weight: 500;
                cursor: pointer;
                white-space: nowrap;
                transition: opacity 0.15s, transform 0.1s;
                display: flex;
                align-items: center;
                gap: 0.4rem;
              }
              .btn:hover { opacity: 0.88; }
              .btn:active { transform: scale(0.98); }
              .btn:disabled { opacity: 0.5; cursor: not-allowed; }
          
              /* ── Error ── */
              .alert-error {
                background: oklch(0.97 0.01 25);
                border: 1px solid oklch(0.88 0.05 25);
                border-radius: var(--radius);
                color: var(--destructive);
                font-size: 0.875rem;
                padding: 0.75rem 1rem;
                margin-bottom: 1.25rem;
                display: none;
              }
          
              /* ── Summary bar ── */
              .summary-bar {
                display: flex;
                align-items: center;
                justify-content: space-between;
                font-size: 0.8125rem;
                color: var(--muted-foreground);
                margin-bottom: 1rem;
              }
              .badge {
                display: inline-flex;
                align-items: center;
                gap: 0.3rem;
                background: var(--accent);
                color: var(--accent-foreground);
                border-radius: 99px;
                padding: 0.2rem 0.65rem;
                font-size: 0.75rem;
                font-weight: 600;
              }
          
              /* ── Tabs ── */
              .tabs-container { margin-bottom: 1.5rem; }
              .tabs-header {
                display: flex;
                border-bottom: 1px solid var(--border);
                margin-bottom: 1.5rem;
                gap: 0;
              }
              .tab-btn {
                padding: 0.55rem 1rem;
                font-size: 0.8125rem;
                font-weight: 500;
                border: none;
                background: none;
                cursor: pointer;
                color: var(--muted-foreground);
                border-bottom: 2px solid transparent;
                margin-bottom: -1px;
                transition: color 0.15s, border-color 0.15s;
              }
              .tab-btn.active {
                color: var(--primary);
                border-bottom-color: var(--primary);
              }
              .tab-panel { display: none; }
              .tab-panel.active { display: block; }
          
              /* ── Raw JSON ── */
              .json-box {
                background: var(--muted);
                border: 1px solid var(--border);
                border-radius: var(--radius);
                padding: 1rem;
                font-family: 'JetBrains Mono', monospace;
                font-size: 0.75rem;
                color: var(--foreground);
                overflow-x: auto;
                white-space: pre-wrap;
                word-break: break-all;
                max-height: 420px;
                overflow-y: auto;
                line-height: 1.6;
              }
          
              /* ── Page cards (raw view) ── */
              .page-card {
                border: 1px solid var(--border);
                border-radius: calc(var(--radius) * 2);
                overflow: hidden;
                margin-bottom: 1rem;
                background: var(--card);
                box-shadow: var(--shadow-sm);
                transition: box-shadow 0.15s;
              }
              .page-card:hover { box-shadow: var(--shadow-md); }
              .page-card-header {
                padding: 0.75rem 1rem;
                background: var(--muted);
                border-bottom: 1px solid var(--border);
                display: flex;
                align-items: center;
                gap: 0.5rem;
              }
              .page-card-header a {
                font-size: 0.875rem;
                font-weight: 600;
                color: var(--primary);
                text-decoration: none;
                word-break: break-all;
              }
              .page-card-header a:hover { text-decoration: underline; }
              .page-num {
                font-size: 0.7rem;
                font-weight: 600;
                background: var(--accent);
                color: var(--accent-foreground);
                border-radius: 99px;
                padding: 0.1rem 0.5rem;
                flex-shrink: 0;
              }
              .page-card-body { padding: 1rem; }
              .meta-desc {
                font-size: 0.8125rem;
                color: var(--muted-foreground);
                margin-bottom: 0.6rem;
                font-style: italic;
              }
              .snippet {
                font-size: 0.8125rem;
                line-height: 1.6;
                margin-bottom: 0.75rem;
                color: var(--foreground);
              }
          
              /* ── Links table ── */
              .links-section-title {
                font-size: 0.7rem;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.07em;
                color: var(--muted-foreground);
                margin-bottom: 0.5rem;
              }
              .data-table {
                width: 100%;
                border-collapse: collapse;
                font-size: 0.8rem;
              }
              .data-table th {
                text-align: left;
                padding: 0.4rem 0.6rem;
                background: var(--muted);
                color: var(--muted-foreground);
                font-weight: 600;
                font-size: 0.7rem;
                text-transform: uppercase;
                letter-spacing: 0.05em;
                border-bottom: 1px solid var(--border);
              }
              .data-table td {
                padding: 0.45rem 0.6rem;
                border-bottom: 1px solid var(--border);
                vertical-align: top;
                line-height: 1.4;
              }
              .data-table tr:last-child td { border-bottom: none; }
              .data-table tr:hover td { background: var(--muted); }
              .data-table td a {
                color: var(--primary);
                word-break: break-all;
                text-decoration: none;
                font-size: 0.775rem;
              }
              .data-table td a:hover { text-decoration: underline; }
              .more-row td { color: var(--muted-foreground); font-style: italic; }
          
              /* ── Structured / PDF-style view ── */
              .section-block {
                margin-bottom: 2rem;
              }
              .section-heading {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                font-family: 'Source Serif 4', serif;
                font-size: 1rem;
                font-weight: 600;
                color: var(--foreground);
                margin-bottom: 0.75rem;
                padding-bottom: 0.5rem;
                border-bottom: 2px solid var(--primary);
              }
              .section-heading .section-icon {
                width: 22px; height: 22px;
                border-radius: 4px;
                background: var(--accent);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 0.7rem;
                flex-shrink: 0;
              }
          
              .kv-table { width: 100%; border-collapse: collapse; font-size: 0.8125rem; }
              .kv-table td {
                padding: 0.45rem 0.75rem;
                border-bottom: 1px solid var(--border);
                vertical-align: top;
              }
              .kv-table tr:last-child td { border-bottom: none; }
              .kv-table .kv-key {
                font-weight: 500;
                color: var(--muted-foreground);
                width: 35%;
                white-space: nowrap;
              }
              .kv-table .kv-val { color: var(--foreground); word-break: break-word; }
              .kv-table tr:nth-child(even) td { background: var(--muted); }
          
              .profile-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
              @media (max-width: 580px) { .profile-grid { grid-template-columns: 1fr; } }
          
              .profile-stat {
                background: var(--muted);
                border: 1px solid var(--border);
                border-radius: var(--radius);
                padding: 0.75rem 1rem;
              }
              .profile-stat .stat-label {
                font-size: 0.7rem;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.06em;
                color: var(--muted-foreground);
                margin-bottom: 0.2rem;
              }
              .profile-stat .stat-value {
                font-size: 0.875rem;
                font-weight: 500;
                color: var(--foreground);
              }
          
              .empty-state {
                text-align: center;
                padding: 3rem 1rem;
                color: var(--muted-foreground);
                font-size: 0.875rem;
              }
              .empty-state svg { opacity: 0.25; margin-bottom: 0.75rem; }
          
              /* ── Spinner ── */
              @keyframes spin { to { transform: rotate(360deg); } }
              .spinner {
                width: 14px; height: 14px;
                border: 2px solid var(--primary-foreground);
                border-top-color: transparent;
                border-radius: 50%;
                animation: spin 0.7s linear infinite;
                display: none;
              }
              .btn.loading .spinner { display: block; }
              .btn.loading .btn-label { display: none; }
            </style>
          </head>
          <body>
          <div class="page-wrap">
          
            <!-- Header -->
            <div class="page-header">
              <div class="page-header-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
              </div>
              <div>
                <h1>Supplier Website Scraper</h1>
                <p>Crawl a supplier's site (same-host) and extract page content, links, and structured capability data.</p>
              </div>
            </div>
          
            <!-- Form card -->
            <div class="card">
              <div class="card-title">Scrape Configuration</div>
              <div id="form-wrap">
                <div class="form-grid">
                  <div class="field">
                    <label for="url">Start URL</label>
                    <input type="url" id="url" value="https://www.gsmwinc.com/" required placeholder="https://example.com/">
                  </div>
                  <div class="field">
                    <label for="limit">Max pages</label>
                    <input type="number" id="limit" min="1" max="100" value="10">
                  </div>
                  <div class="field">
                    <label>&nbsp;</label>
                    <button class="btn" id="scrape-btn" onclick="runScrape()">
                      <span class="btn-label">Scrape website</span>
                      <div class="spinner"></div>
                    </button>
                  </div>
                </div>
                <div class="checkbox-row" style="margin-top:0.75rem">
                  <input type="checkbox" id="save">
                  <label for="save">Save pages to database</label>
                </div>
              </div>
            </div>
          
            <!-- Error -->
            <div class="alert-error" id="alert-error"></div>
          
            <!-- Results -->
            <div id="results" style="display:none">
          
              <div class="summary-bar">
                <span id="summary-text"></span>
                <span class="badge" id="page-count-badge"></span>
              </div>
          
              <!-- Tabs -->
              <div class="tabs-container">
                <div class="tabs-header">
                  <button class="tab-btn active" onclick="switchTab('pages', this)">
                    <svg style="display:inline;vertical-align:-3px" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
                    &nbsp;Pages
                  </button>
                  <button class="tab-btn" onclick="switchTab('structured', this)">
                    <svg style="display:inline;vertical-align:-3px" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10,9 9,9 8,9"/></svg>
                    &nbsp;Structured Profile
                  </button>
                  <button class="tab-btn" onclick="switchTab('json', this)">
                    <svg style="display:inline;vertical-align:-3px" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16,18 22,12 16,6"/><polyline points="8,6 2,12 8,18"/></svg>
                    &nbsp;Raw JSON
                  </button>
                </div>
          
                <!-- Tab: Pages -->
                <div class="tab-panel active" id="tab-pages"></div>
          
                <!-- Tab: Structured Profile -->
                <div class="tab-panel" id="tab-structured">
                  <div id="structured-content"></div>
                </div>
          
                <!-- Tab: Raw JSON -->
                <div class="tab-panel" id="tab-json">
                  <div class="card">
                    <div class="card-title">Response Payload</div>
                    <pre class="json-box" id="json-output"></pre>
                  </div>
                </div>
              </div>
          
            </div><!-- /results -->
          
          </div><!-- /page-wrap -->
          
          <script>
            let lastData = null;
          
            function switchTab(id, btn) {
              document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
              document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
              document.getElementById('tab-' + id).classList.add('active');
              btn.classList.add('active');
            }
          
            function escapeHtml(s) {
              if (!s) return '';
              const d = document.createElement('div');
              d.textContent = s;
              return d.innerHTML;
            }
          
            async function runScrape() {
              const url   = document.getElementById('url').value.trim();
              const limit = parseInt(document.getElementById('limit').value, 10) || 10;
              const save  = document.getElementById('save').checked;
              const btn   = document.getElementById('scrape-btn');
              const errEl = document.getElementById('alert-error');
              const resEl = document.getElementById('results');
          
              if (!url) return;
          
              errEl.style.display = 'none';
              resEl.style.display = 'none';
              btn.classList.add('loading');
              btn.disabled = true;
          
              try {
                const r = await fetch('/api/scrape/website?url=' + encodeURIComponent(url) + '&limit=' + limit + '&save=' + save);
                const data = await r.json();
                if (!r.ok) {
                  errEl.textContent = data.message || 'Request failed: ' + r.status;
                  errEl.style.display = 'block';
                  return;
                }
                lastData = data;
                renderResults(data, url);
                resEl.style.display = 'block';
              } catch (err) {
                errEl.textContent = err.message || 'Request failed';
                errEl.style.display = 'block';
              } finally {
                btn.classList.remove('loading');
                btn.disabled = false;
              }
            }
          
            function renderResults(data, startUrl) {
              const pages = data.pages || [];
              const count = data.totalPagesVisited || pages.length;
          
              document.getElementById('summary-text').textContent =
                'Scraped from ' + escapeHtml(startUrl);
              document.getElementById('page-count-badge').textContent = count + ' page' + (count !== 1 ? 's' : '');
          
              // ── Pages tab ──
              const pagesContainer = document.getElementById('tab-pages');
              if (!pages.length) {
                pagesContainer.innerHTML = '<div class="empty-state"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg><div>No pages returned.</div></div>';
              } else {
                pagesContainer.innerHTML = '';
                pages.forEach((page, i) => {
                  const links = page.links || [];
                  const shownLinks = links.slice(0, 15);
                  const extraCount = links.length - shownLinks.length;
          
                  const linkRows = shownLinks.map(l =>
                    `<tr><td><a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.url)}</a></td><td>${escapeHtml(l.text || '—')}</td></tr>`
                  ).join('');
                  const moreRow = extraCount > 0
                    ? `<tr class="more-row"><td colspan="2">…and ${extraCount} more links</td></tr>`
                    : '';
          
                  const card = document.createElement('div');
                  card.className = 'page-card';
                  card.innerHTML = `
                    <div class="page-card-header">
                      <span class="page-num">${i + 1}</span>
                      <a href="${escapeHtml(page.pageUrl)}" target="_blank" rel="noopener">${escapeHtml(page.title || page.pageUrl)}</a>
                    </div>
                    <div class="page-card-body">
                      ${page.metaDescription ? `<div class="meta-desc">${escapeHtml(page.metaDescription)}</div>` : ''}
                      ${page.contentSnippet ? `<div class="snippet">${escapeHtml(page.contentSnippet)}</div>` : ''}
                      ${links.length ? `
                        <div class="links-section-title">Links found (${links.length})</div>
                        <table class="data-table">
                          <thead><tr><th>URL</th><th>Link text</th></tr></thead>
                          <tbody>${linkRows}${moreRow}</tbody>
                        </table>` : '<div style="font-size:0.8rem;color:var(--muted-foreground)">No links found on this page.</div>'}
                    </div>`;
                  pagesContainer.appendChild(card);
                });
              }
          
              // ── Raw JSON tab ──
              document.getElementById('json-output').textContent = JSON.stringify(data, null, 2);
          
              // ── Structured tab ──
              renderStructured(data, startUrl);
            }
          
            function renderStructured(data, startUrl) {
              const pages = data.pages || [];
              const container = document.getElementById('structured-content');
          
              // Aggregate all text, links, meta
              const allLinks = [];
              const allMeta  = [];
              pages.forEach(p => {
                if (p.metaDescription) allMeta.push({ url: p.pageUrl, title: p.title, meta: p.metaDescription });
                (p.links || []).forEach(l => allLinks.push({ source: p.pageUrl, ...l }));
              });
          
              const uniqueHosts = [...new Set(allLinks.map(l => { try { return new URL(l.url).hostname; } catch { return '—'; } }))];
              const internalLinks = allLinks.filter(l => { try { return new URL(l.url).hostname === new URL(startUrl).hostname; } catch { return false; }});
              const externalLinks = allLinks.filter(l => { try { return new URL(l.url).hostname !== new URL(startUrl).hostname; } catch { return false; }});
          
              container.innerHTML = `
                <!-- § 1 Site Overview -->
                <div class="card section-block">
                  <div class="section-heading">
                    <div class="section-icon">①</div>
                    Site Overview
                  </div>
                  <table class="kv-table">
                    <tr><td class="kv-key">Start URL</td><td class="kv-val"><a href="${escapeHtml(startUrl)}" target="_blank" rel="noopener" style="color:var(--primary)">${escapeHtml(startUrl)}</a></td></tr>
                    <tr><td class="kv-key">Pages crawled</td><td class="kv-val">${data.totalPagesVisited || pages.length}</td></tr>
                    <tr><td class="kv-key">Total links found</td><td class="kv-val">${allLinks.length}</td></tr>
                    <tr><td class="kv-key">Internal links</td><td class="kv-val">${internalLinks.length}</td></tr>
                    <tr><td class="kv-key">External links</td><td class="kv-val">${externalLinks.length}</td></tr>
                    <tr><td class="kv-key">Unique linked hosts</td><td class="kv-val">${uniqueHosts.length}</td></tr>
                  </table>
                </div>
          
                <!-- § 2 Page Inventory -->
                <div class="card section-block">
                  <div class="section-heading">
                    <div class="section-icon">②</div>
                    Page Inventory
                  </div>
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Page Title</th>
                        <th>URL</th>
                        <th>Links</th>
                        <th>Has Meta?</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${pages.map((p, i) => `
                        <tr>
                          <td style="color:var(--muted-foreground);font-variant-numeric:tabular-nums">${i + 1}</td>
                          <td style="font-weight:500">${escapeHtml(p.title || '—')}</td>
                          <td><a href="${escapeHtml(p.pageUrl)}" target="_blank" rel="noopener">${escapeHtml(p.pageUrl)}</a></td>
                          <td style="text-align:center">${(p.links || []).length}</td>
                          <td style="text-align:center">${p.metaDescription ? '✓' : '—'}</td>
                        </tr>`).join('')}
                    </tbody>
                  </table>
                </div>
          
                <!-- § 3 Meta Descriptions -->
                <div class="card section-block">
                  <div class="section-heading">
                    <div class="section-icon">③</div>
                    Meta Descriptions
                  </div>
                  ${allMeta.length ? `
                  <table class="data-table">
                    <thead><tr><th>Page</th><th>Meta Description</th></tr></thead>
                    <tbody>
                      ${allMeta.map(m => `
                        <tr>
                          <td style="font-weight:500;white-space:nowrap"><a href="${escapeHtml(m.url)}" target="_blank" rel="noopener">${escapeHtml(m.title || m.url)}</a></td>
                          <td style="color:var(--muted-foreground);font-style:italic">${escapeHtml(m.meta)}</td>
                        </tr>`).join('')}
                    </tbody>
                  </table>` : '<div style="font-size:0.8125rem;color:var(--muted-foreground)">No meta descriptions found across crawled pages.</div>'}
                </div>
          
                <!-- § 4 Content Snippets -->
                <div class="card section-block">
                  <div class="section-heading">
                    <div class="section-icon">④</div>
                    Content Snippets
                  </div>
                  ${pages.filter(p => p.contentSnippet).length ? pages.filter(p => p.contentSnippet).map((p, i) => `
                    <div style="margin-bottom:${i < pages.filter(x=>x.contentSnippet).length-1 ? '1rem' : '0'};padding-bottom:${i < pages.filter(x=>x.contentSnippet).length-1 ? '1rem' : '0'};border-bottom:${i < pages.filter(x=>x.contentSnippet).length-1 ? '1px solid var(--border)' : 'none'}">
                      <div style="font-size:0.75rem;font-weight:600;color:var(--muted-foreground);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:0.3rem">
                        <a href="${escapeHtml(p.pageUrl)}" target="_blank" rel="noopener" style="color:var(--primary);text-decoration:none">${escapeHtml(p.title || p.pageUrl)}</a>
                      </div>
                      <div style="font-size:0.8125rem;line-height:1.65;color:var(--foreground)">${escapeHtml(p.contentSnippet)}</div>
                    </div>`).join('') : '<div style="font-size:0.8125rem;color:var(--muted-foreground)">No content snippets returned.</div>'}
                </div>
          
                <!-- § 5 External Links -->
                <div class="card section-block">
                  <div class="section-heading">
                    <div class="section-icon">⑤</div>
                    External Links (${externalLinks.length})
                  </div>
                  ${externalLinks.length ? `
                  <table class="data-table">
                    <thead><tr><th>Link URL</th><th>Link Text</th><th>Source Page</th></tr></thead>
                    <tbody>
                      ${externalLinks.slice(0, 50).map(l => `
                        <tr>
                          <td><a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.url)}</a></td>
                          <td>${escapeHtml(l.text || '—')}</td>
                          <td style="color:var(--muted-foreground);font-size:0.75rem">${escapeHtml(l.source)}</td>
                        </tr>`).join('')}
                      ${externalLinks.length > 50 ? `<tr class="more-row"><td colspan="3">…and ${externalLinks.length - 50} more</td></tr>` : ''}
                    </tbody>
                  </table>` : '<div style="font-size:0.8125rem;color:var(--muted-foreground)">No external links found.</div>'}
                </div>
              `;
            }
          </script>
          </body>
          </html>
            """;
        return ResponseEntity.ok().contentType(MediaType.TEXT_HTML).body(html);
    }
}
