package com.exiger.supplierportal.controller;

import com.exiger.supplierportal.dto.aboutpage.GenerateAboutPageRequest;
import com.exiger.supplierportal.dto.aboutpage.GenerateAboutPageResponse;
import com.exiger.supplierportal.service.llm.SupplierAboutPageLlmService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Generates supplier about-page profile JSON (aligned with {@code model.aboutpage}) from scraped site data,
 * Exiger entity resolution (when configured), and optional external JSON.
 */
@Tag(name = "About page (LLM)", description = "Generate supplier about-page profile from scrape, entity resolution lookup, and Gemini")
@RestController
@RequestMapping("/api/about-page")
@RequiredArgsConstructor
public class AboutPageLlmController {

    private final SupplierAboutPageLlmService supplierAboutPageLlmService;

    @Operation(summary = "Generate profile from scrape + entity lookup + LLM", description = "Scrapes the supplied site when request.startUrl is present. If request.startUrl is omitted and request.companyName is provided, it first resolves the best website from Exiger entity resolution and requires a match score of at least 0.90 before scraping. Entity lookup uses request.companyName when provided; otherwise it derives a company name from the homepage <title>.")
    @PostMapping("/generate")
    public ResponseEntity<GenerateAboutPageResponse> generate(@Valid @RequestBody GenerateAboutPageRequest request) {
        return ResponseEntity.ok(supplierAboutPageLlmService.generate(request));
    }

    /**
     * Self-contained HTML demo: form calls POST /api/about-page/generate and shows JSON response.
     */
    @GetMapping(value = "/demo", produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<String> demoPage() {
        String html = """
          <!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>About Page Generator — Supplier Portal</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    :root {
      --background:            oklch(0.967 0.0029 264.5419);
      --foreground:            oklch(0.3211 0 0);
      --card:                  oklch(1 0 0);
      --card-foreground:       oklch(0.3211 0 0);
      --primary:               oklch(0.6393 0.2064 288.3449);
      --primary-foreground:    oklch(1 0 0);
      --secondary:             oklch(0.967 0.0029 264.5419);
      --secondary-foreground:  oklch(0.4461 0.0263 256.8018);
      --muted:                 oklch(0.9846 0.0017 247.8389);
      --muted-foreground:      oklch(0.551 0.0234 264.3637);
      --accent:                oklch(0.9514 0.025 236.8242);
      --accent-foreground:     oklch(0.3791 0.1378 265.5222);
      --destructive:           oklch(0.6368 0.2078 25.3313);
      --border:                oklch(0.9276 0.0058 264.5313);
      --input:                 oklch(0.9276 0.0058 264.5313);
      --ring:                  oklch(0.6231 0.188 259.8145);
      --radius:                0.375rem;
      --shadow-sm:             0 0px 4.5px 1.5px hsl(0 0% 0% / 0.04), 0 1px 2px 0.5px hsl(0 0% 0% / 0.04);
      --shadow-md:             0 0px 4.5px 1.5px hsl(0 0% 0% / 0.04), 0 2px 4px 0.5px hsl(0 0% 0% / 0.04);
    }

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'Inter', sans-serif;
      background: var(--background);
      color: var(--foreground);
      min-height: 100vh;
      padding: 2.5rem 1.5rem 4rem;
    }

    .page-wrap { max-width: 900px; margin: 0 auto; }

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
      width: 36px; height: 36px;
      border-radius: var(--radius);
      background: var(--primary);
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0; margin-top: 2px;
    }
    .page-header-icon svg { color: var(--primary-foreground); }
    .page-header h1 {
      font-family: 'Source Serif 4', serif;
      font-size: 1.5rem; font-weight: 600;
      color: var(--foreground); line-height: 1.3;
    }
    .page-header p {
      font-size: 0.8125rem; color: var(--muted-foreground);
      margin-top: 0.2rem; line-height: 1.6;
    }
    .page-header p code {
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.75rem;
      background: var(--muted);
      border: 1px solid var(--border);
      border-radius: 3px;
      padding: 0 0.3rem;
    }

    /* ── Link bar ── */
    .link-bar {
      background: var(--muted);
      border: 1px solid var(--border);
      border-radius: calc(var(--radius) * 2);
      padding: 0.65rem 1rem;
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.4rem;
      font-size: 0.8rem;
    }
    .link-bar span { color: var(--muted-foreground); font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; font-size: 0.7rem; }
    .link-bar a { color: var(--primary); font-weight: 500; text-decoration: none; }
    .link-bar a:hover { text-decoration: underline; }
    .link-bar .sep { color: var(--border); }
    .self-url {
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.7rem;
      color: var(--muted-foreground);
      width: 100%;
      margin-top: 0.15rem;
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
      font-size: 0.75rem; font-weight: 600;
      text-transform: uppercase; letter-spacing: 0.07em;
      color: var(--muted-foreground); margin-bottom: 1rem;
    }

    /* ── Form ── */
    .field { margin-bottom: 1rem; }
    .field:last-of-type { margin-bottom: 0; }
    label {
      display: block; font-size: 0.8rem; font-weight: 500;
      color: var(--muted-foreground); margin-bottom: 0.35rem;
    }
    input[type="url"],
    input[type="text"],
    input[type="number"],
    textarea {
      width: 100%;
      padding: 0.5rem 0.75rem;
      border: 1px solid var(--input);
      border-radius: var(--radius);
      background: var(--background);
      font-family: 'Inter', sans-serif;
      font-size: 0.875rem;
      color: var(--foreground);
      outline: none;
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    textarea {
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.775rem;
      min-height: 80px;
      resize: vertical;
    }
    input[type="number"] { width: 100px; }
    input:focus, textarea:focus {
      border-color: var(--ring);
      box-shadow: 0 0 0 3px oklch(0.6231 0.188 259.8145 / 0.15);
    }
    .hint {
      font-size: 0.75rem; color: var(--muted-foreground);
      margin-top: 0.3rem; line-height: 1.5;
    }
    .hint code {
      font-family: 'JetBrains Mono', monospace; font-size: 0.72rem;
      background: var(--muted); border: 1px solid var(--border);
      border-radius: 3px; padding: 0 0.25rem;
    }

    .checkbox-row {
      display: flex; align-items: center; gap: 0.5rem;
      margin-bottom: 1.25rem; margin-top: 0.25rem;
    }
    input[type="checkbox"] { width: 15px; height: 15px; accent-color: var(--primary); cursor: pointer; }
    .checkbox-row label { font-size: 0.8125rem; color: var(--foreground); font-weight: 500; cursor: pointer; margin: 0; }

    .form-actions { display: flex; align-items: center; gap: 0.75rem; margin-top: 1.25rem; }

    .btn {
      height: 2.25rem; padding: 0 1rem;
      background: var(--primary); color: var(--primary-foreground);
      border: none; border-radius: var(--radius);
      font-family: 'Inter', sans-serif; font-size: 0.875rem; font-weight: 500;
      cursor: pointer; display: flex; align-items: center; gap: 0.4rem;
      transition: opacity 0.15s, transform 0.1s; white-space: nowrap;
    }
    .btn:hover { opacity: 0.88; }
    .btn:active { transform: scale(0.98); }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; }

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

    /* ── Error ── */
    .alert-error {
      background: oklch(0.97 0.01 25);
      border: 1px solid oklch(0.88 0.05 25);
      border-radius: var(--radius);
      color: var(--destructive);
      font-size: 0.875rem; padding: 0.75rem 1rem;
      margin-bottom: 1.25rem; display: none;
    }

    /* ── Tabs ── */
    .tabs-header {
      display: flex; border-bottom: 1px solid var(--border);
      margin-bottom: 1.5rem;
    }
    .tab-btn {
      padding: 0.55rem 1rem; font-size: 0.8125rem; font-weight: 500;
      border: none; background: none; cursor: pointer;
      color: var(--muted-foreground);
      border-bottom: 2px solid transparent; margin-bottom: -1px;
      transition: color 0.15s, border-color 0.15s;
      display: flex; align-items: center; gap: 0.35rem;
    }
    .tab-btn.active { color: var(--primary); border-bottom-color: var(--primary); }
    .tab-panel { display: none; }
    .tab-panel.active { display: block; }

    /* ── JSON ── */
    .json-box {
      background: var(--muted); border: 1px solid var(--border);
      border-radius: var(--radius); padding: 1rem;
      font-family: 'JetBrains Mono', monospace; font-size: 0.75rem;
      color: var(--foreground); overflow-x: auto; white-space: pre-wrap;
      word-break: break-all; max-height: 460px; overflow-y: auto; line-height: 1.65;
    }

    /* ── Structured sections ── */
    .section-block { margin-bottom: 1.75rem; }

    .section-heading {
      display: flex; align-items: center; gap: 0.5rem;
      font-family: 'Source Serif 4', serif;
      font-size: 1rem; font-weight: 600;
      color: var(--foreground);
      padding-bottom: 0.5rem;
      border-bottom: 2px solid var(--primary);
      margin-bottom: 0.85rem;
    }
    .section-icon {
      width: 22px; height: 22px;
      border-radius: 4px; background: var(--accent);
      display: flex; align-items: center; justify-content: center;
      font-size: 0.7rem; flex-shrink: 0;
      color: var(--accent-foreground); font-weight: 700;
    }

    .sub-heading {
      font-size: 0.75rem; font-weight: 600;
      text-transform: uppercase; letter-spacing: 0.06em;
      color: var(--muted-foreground);
      margin: 1.1rem 0 0.5rem;
    }

    /* Key-value table */
    .kv-table { width: 100%; border-collapse: collapse; font-size: 0.8125rem; }
    .kv-table td { padding: 0.45rem 0.75rem; border-bottom: 1px solid var(--border); vertical-align: top; }
    .kv-table tr:last-child td { border-bottom: none; }
    .kv-table .kv-key { font-weight: 500; color: var(--muted-foreground); width: 38%; white-space: nowrap; }
    .kv-table .kv-val { color: var(--foreground); word-break: break-word; }
    .kv-table tr:nth-child(even) td { background: var(--muted); }

    /* Data table (multi-column) */
    .data-table { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
    .data-table th {
      text-align: left; padding: 0.4rem 0.65rem;
      background: var(--muted); color: var(--muted-foreground);
      font-weight: 600; font-size: 0.7rem;
      text-transform: uppercase; letter-spacing: 0.05em;
      border-bottom: 1px solid var(--border);
    }
    .data-table td { padding: 0.45rem 0.65rem; border-bottom: 1px solid var(--border); vertical-align: top; line-height: 1.45; }
    .data-table tr:last-child td { border-bottom: none; }
    .data-table tr:hover td { background: var(--muted); }

    /* Risk pill */
    .pill {
      display: inline-block; border-radius: 99px;
      padding: 0.15rem 0.55rem; font-size: 0.7rem; font-weight: 600;
      white-space: nowrap;
    }
    .pill-low    { background: oklch(0.94 0.05 145); color: oklch(0.35 0.1 145); }
    .pill-medium { background: oklch(0.96 0.06 80);  color: oklch(0.45 0.12 80); }
    .pill-high   { background: oklch(0.95 0.07 30);  color: oklch(0.45 0.15 30); }
    .pill-unknown { background: var(--muted); color: var(--muted-foreground); }

    .empty-note { font-size: 0.8125rem; color: var(--muted-foreground); font-style: italic; }

    .flag-yes { color: oklch(0.45 0.15 30); font-weight: 600; }
    .flag-no  { color: oklch(0.45 0.1 145); }

    .id-list {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .id-item {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
      align-items: baseline;
      padding: 0.35rem 0.5rem;
      border: 1px solid var(--border);
      border-radius: 0.4rem;
      background: var(--muted);
    }
    .id-auth {
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--muted-foreground);
    }
    .id-value {
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.76rem;
      color: var(--foreground);
      word-break: break-all;
    }
  </style>
</head>
<body>
<div class="page-wrap">

  <!-- Header -->
  <div class="page-header">
    <div class="page-header-icon">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14,2 14,8 20,8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10,9 9,9 8,9"/>
      </svg>
    </div>
    <div>
      <h1>About Page Generator</h1>
      <p>
        Flow: scrape → <strong>entity resolution</strong> (uses provided company name when present; otherwise derives a company name from homepage <code>&lt;title&gt;</code>: prefers segment after last <code> - </code> when it looks like a real name, otherwise text before first <code> | </code>; HTML entities decoded) → <strong>Gemini</strong>.
        Set <code>ENTITY_RESOLUTION_*</code> and <code>GEMINI_API_KEY</code> in <code>.env</code>. Optional <strong>Save</strong> writes profile, legal identity, and UBOs.
      </p>
    </div>
  </div>

  <!-- Link bar -->
  <div class="link-bar">
    <span>Links</span>
    <a href="/swagger-ui.html">Supplier Portal API (Swagger)</a>
    <span class="sep">·</span>
    <a href="https://entity-res-prod.oneexiger.com/lookup/v1/swagger-ui/index.html" target="_blank" rel="noopener noreferrer">Entity Resolution API (Swagger)</a>
    <div class="self-url" id="demoSelfLink"></div>
  </div>

  <!-- Form -->
  <div class="card">
    <div class="card-title">Generation Configuration</div>

    <div class="field">
      <label for="supplierId">Supplier ID</label>
      <input type="text" id="supplierId" value="demo-supplier-1" required>
    </div>

    <div class="field">
      <label for="startUrl">Start URL <span style="font-weight:400;color:var(--muted-foreground)">(optional if Company Name is provided)</span></label>
      <input type="url" id="startUrl" value="">
      <p class="hint">Provide this when you already know the website to scrape. If blank, the API will try to resolve a website from Company Name using entity resolution before scraping.</p>
    </div>

    <div class="field">
      <label for="companyName">Company Name <span style="font-weight:400;color:var(--muted-foreground)">(required if Start URL is blank)</span></label>
      <input type="text" id="companyName" value="Exiger">
      <p class="hint">Used directly for entity resolution. When Start URL is blank, the demo resolves candidate website URLs from this name and only proceeds when the best entity match score is at least <code>0.90</code>.</p>
    </div>

    <div class="field">
      <label for="pageLimit">Max pages to scrape</label>
      <input type="number" id="pageLimit" min="1" max="100" value="3">
      <p class="hint">Lower is faster for testing (fewer pages → smaller prompt).</p>
    </div>

    <div class="field">
      <label for="external">Additional external JSON <span style="font-weight:400;color:var(--muted-foreground)">(optional)</span></label>
      <textarea id="external" placeholder='{"source":"manual","notes":"optional"}'></textarea>
    </div>

    <div class="checkbox-row">
      <input type="checkbox" id="save">
      <label for="save">Save profile + legal identity + UBOs to database</label>
    </div>

    <div class="form-actions">
      <button class="btn" id="gen-btn" onclick="runGenerate()">
        <span class="btn-label">Generate profile</span>
        <div class="spinner"></div>
      </button>
    </div>
  </div>

  <!-- Error -->
  <div class="alert-error" id="alert-error"></div>

  <!-- Results -->
  <div id="results" style="display:none">

    <!-- Tabs -->
    <div class="tabs-header">
      <button class="tab-btn active" onclick="switchTab('structured', this)">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>
        Structured Profile
      </button>
      <button class="tab-btn" onclick="switchTab('json', this)">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16,18 22,12 16,6"/><polyline points="8,6 2,12 8,18"/></svg>
        Raw JSON
      </button>
    </div>

    <!-- Structured tab -->
    <div class="tab-panel active" id="tab-structured">
      <div id="structured-content"></div>
    </div>

    <!-- JSON tab -->
    <div class="tab-panel" id="tab-json">
      <div class="card">
        <div class="card-title">Response Payload</div>
        <pre class="json-box" id="json-output"></pre>
      </div>
    </div>

  </div>

</div><!-- /page-wrap -->

<script>
  (function() {
    var el = document.getElementById('demoSelfLink');
    if (el) el.textContent = 'This demo: ' + window.location.href;
  })();

  function switchTab(id, btn) {
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('tab-' + id).classList.add('active');
    btn.classList.add('active');
  }

  function esc(s) {
    if (s == null) return '';
    const d = document.createElement('div');
    d.textContent = String(s);
    return d.innerHTML;
  }

  function pill(val) {
    if (!val) return '<span class="pill pill-unknown">—</span>';
    const v = val.toString().toLowerCase();
    if (v.includes('low'))    return `<span class="pill pill-low">${esc(val)}</span>`;
    if (v.includes('medium') || v.includes('moderate')) return `<span class="pill pill-medium">${esc(val)}</span>`;
    if (v.includes('high') || v.includes('critical'))   return `<span class="pill pill-high">${esc(val)}</span>`;
    return `<span class="pill pill-unknown">${esc(val)}</span>`;
  }

  function val(v, fallback) {
    if (v == null || v === '' || (Array.isArray(v) && v.length === 0)) return `<span style="color:var(--muted-foreground);font-style:italic">${fallback || 'Not provided'}</span>`;
    if (Array.isArray(v)) return v.map(esc).join(', ');
    return esc(v);
  }

  function formatRegistrationNumbers(v) {
    if (v == null || v === '') return val(v);
    if (Array.isArray(v)) return val(v);
    if (typeof v !== 'string') return val(v);

    const matches = [...v.matchAll(/{"authority":"([^"]+)","identifierNumber":"([^"]+)"}/g)];
    if (!matches.length) return val(v);

    return `<div class="id-list">${matches.map(([, authority, identifier]) => `
      <div class="id-item">
        <span class="id-auth">${esc(authority)}</span>
        <span class="id-value">${esc(identifier)}</span>
      </div>
    `).join('')}</div>`;
  }

  async function runGenerate() {
    const supplierId = document.getElementById('supplierId').value.trim();
    const startUrl   = document.getElementById('startUrl').value.trim();
    const companyName = document.getElementById('companyName').value.trim();
    const pageLimit  = parseInt(document.getElementById('pageLimit').value, 10) || 3;
    const ext        = document.getElementById('external').value.trim();
    const save       = document.getElementById('save').checked;
    const btn        = document.getElementById('gen-btn');
    const errEl      = document.getElementById('alert-error');
    const resEl      = document.getElementById('results');

    errEl.style.display = 'none';
    resEl.style.display = 'none';
    btn.classList.add('loading');
    btn.disabled = true;

    if (!startUrl && !companyName) {
      errEl.textContent = 'Provide either Start URL or Company Name.';
      errEl.style.display = 'block';
      btn.classList.remove('loading');
      btn.disabled = false;
      return;
    }

    const body = { supplierId, pageLimit, save };
    if (startUrl) body.startUrl = startUrl;
    if (companyName) body.companyName = companyName;
    if (ext) {
      try { JSON.parse(ext); body.externalSupplierDataJson = ext; }
      catch {
        errEl.textContent = 'External data must be valid JSON.';
        errEl.style.display = 'block';
        btn.classList.remove('loading'); btn.disabled = false; return;
      }
    }

    try {
      const r = await fetch('/api/about-page/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await r.json();
      if (!r.ok) {
        errEl.textContent = data.message || ('HTTP ' + r.status);
        errEl.style.display = 'block';
        return;
      }
      document.getElementById('json-output').textContent = JSON.stringify(data, null, 2);
      renderStructured(data);
      resEl.style.display = 'block';
    } catch (err) {
      errEl.textContent = err.message || 'Request failed';
      errEl.style.display = 'block';
    } finally {
      btn.classList.remove('loading');
      btn.disabled = false;
    }
  }

  /* ──────────────────────────────────────────────
     Structured renderer — mirrors the PDF template
     Field names match GenerateAboutPageResponse /
     SupplierAboutPageLlmResult DTOs exactly.
  ────────────────────────────────────────────── */
  function renderStructured(data) {
    // Top-level response fields
    const supplierId   = data.supplierId;
    const startUrl     = data.startUrl;
    const pagesScraped = data.pagesScraped;
    const entityName   = data.entityResolutionCompanyNameSearched;
    const erAttempted  = data.entityResolutionLookupAttempted;
    const erIncluded   = data.entityResolutionResponseIncluded;
    const saved        = data.saved;

    // profile = SupplierAboutPageLlmResult
    const d = data.profile || {};

    // top-level profile scalars
    const overallCriticalityTier  = d.overallCriticalityTier;
    const compositeRiskScore      = d.compositeRiskScore;
    const overallSupplierRiskTier = d.overallSupplierRiskTier;
    const recommendedAction       = d.recommendedAction;
    const executiveSummary        = d.executiveSummary;

    // nested objects
    const li  = d.legalIdentity                || {};   // SupplierLegalIdentityLlmDto
    const spc = d.serviceProductClassification || {};   // SupplierServiceProductClassificationLlmDto

    // lists
    const capabilities               = d.capabilities               || [];  // SupplierCapabilityLlmDto
    const corporateStructureEntries  = d.corporateStructureEntries  || [];  // SupplierCorporateStructureEntryLlmDto
    const criticalityFactors         = d.criticalityFactors         || [];  // SupplierCriticalityFactorLlmDto
    const domainWeightedScores       = d.domainWeightedScores       || [];  // SupplierDomainWeightedScoreLlmDto
    const fourthPartyExposures       = d.fourthPartyExposures       || [];  // SupplierFourthPartyExposureLlmDto
    const inherentResidualRisks      = d.inherentResidualRisks      || [];  // SupplierInherentResidualRiskLlmDto
    const mitigationPlanItems        = d.mitigationPlanItems        || [];  // SupplierMitigationPlanItemLlmDto
    const monitoringFrameworks       = d.monitoringFrameworks       || [];  // SupplierMonitoringFrameworkLlmDto
    const operationalResilienceControls = d.operationalResilienceControls || []; // SupplierOperationalResilienceControlLlmDto
    const riskAssessments            = d.riskAssessments            || [];  // SupplierRiskAssessmentLlmDto
    const technicalDepths            = d.technicalDepths            || [];  // SupplierTechnicalDepthLlmDto
    const ubos                       = li.ultimateBeneficialOwners  || [];

    // ── Render helpers ──────────────────────────────
    const section = (num, label, body) => `
      <div class="card section-block">
        <div class="section-heading">
          <div class="section-icon">${esc(num)}</div>
          ${esc(label)}
        </div>
        ${body}
      </div>`;

    const sub = (label) => `<div class="sub-heading">${esc(label)}</div>`;

    const emptyNote = (msg) => `<p class="empty-note">${msg || 'No data returned by LLM.'}</p>`;

    // ── §0 — Request / Entity Resolution Meta ───────
    const s0 = section('◎', 'Request & Entity Resolution', `
      <table class="kv-table">
        <tr><td class="kv-key">Supplier ID</td><td class="kv-val">${val(supplierId)}</td></tr>
        <tr><td class="kv-key">Start URL</td><td class="kv-val"><a href="${esc(startUrl)}" target="_blank" rel="noopener" style="color:var(--primary)">${esc(startUrl)}</a></td></tr>
        <tr><td class="kv-key">Pages Scraped</td><td class="kv-val">${val(pagesScraped)}</td></tr>
        <tr><td class="kv-key">Entity Name Searched</td><td class="kv-val">${val(entityName)}</td></tr>
        <tr><td class="kv-key">Lookup Attempted</td><td class="kv-val">${erAttempted ? '<span class="flag-no">✓ Yes</span>' : '<span style="color:var(--muted-foreground)">No</span>'}</td></tr>
        <tr><td class="kv-key">Response Included</td><td class="kv-val">${erIncluded ? '<span class="flag-no">✓ Yes</span>' : '<span style="color:var(--muted-foreground)">No</span>'}</td></tr>
        <tr><td class="kv-key">Saved to Database</td><td class="kv-val">${saved ? '<span class="flag-no">✓ Saved</span>' : '<span style="color:var(--muted-foreground)">No</span>'}</td></tr>
      </table>
    `);

    // ── §1 — Entity & Corporate Structure ───────────
    // legalIdentity fields: legalName, dbaNames, registrationNumbers, dunsUei, taxId,
    //   countryOfIncorporation, yearEstablished, ownershipType, parentCompany,
    //   sanctionsScreeningStatus, adverseMediaScreeningStatus, ultimateBeneficialOwners[]
    // corporateStructureEntries[]: entityName, jurisdiction, functionRole, ownershipPercentage, riskFlags
    // ubos[]: ownerName, ownershipPercentage, riskFlags

    const s1 = section('①', 'Entity & Corporate Structure', `
      ${sub('A. Legal Identity')}
      <table class="kv-table">
        <tr><td class="kv-key">Legal Name</td><td class="kv-val">${val(li.legalName)}</td></tr>
        <tr><td class="kv-key">DBA Names</td><td class="kv-val">${val(li.dbaNames)}</td></tr>
        <tr><td class="kv-key">Registration Number(s)</td><td class="kv-val">${formatRegistrationNumbers(li.registrationNumbers)}</td></tr>
        <tr><td class="kv-key">DUNS / UEI</td><td class="kv-val">${val(li.dunsUei)}</td></tr>
        <tr><td class="kv-key">Tax ID</td><td class="kv-val">${val(li.taxId)}</td></tr>
        <tr><td class="kv-key">Country of Incorporation</td><td class="kv-val">${val(li.countryOfIncorporation)}</td></tr>
        <tr><td class="kv-key">Year Established</td><td class="kv-val">${val(li.yearEstablished)}</td></tr>
        <tr><td class="kv-key">Ownership Type</td><td class="kv-val">${val(li.ownershipType)}</td></tr>
        <tr><td class="kv-key">Parent Company</td><td class="kv-val">${val(li.parentCompany)}</td></tr>
        <tr><td class="kv-key">Sanctions Screening Status</td><td class="kv-val">${val(li.sanctionsScreeningStatus)}</td></tr>
        <tr><td class="kv-key">Adverse Media Screening Status</td><td class="kv-val">${val(li.adverseMediaScreeningStatus)}</td></tr>
      </table>

      ${sub('B. Corporate Structure Mapping')}
      ${corporateStructureEntries.length ? `
      <table class="data-table">
        <thead><tr><th>Entity Name</th><th>Jurisdiction</th><th>Function / Role</th><th>Ownership %</th><th>Risk Flags</th></tr></thead>
        <tbody>${corporateStructureEntries.map(r => `
          <tr>
            <td style="font-weight:500">${val(r.entityName)}</td>
            <td>${val(r.jurisdiction)}</td>
            <td>${val(r.functionRole)}</td>
            <td>${val(r.ownershipPercentage)}</td>
            <td>${r.riskFlags ? `<span class="flag-yes">${esc(r.riskFlags)}</span>` : '<span class="flag-no">None</span>'}</td>
          </tr>`).join('')}
        </tbody>
      </table>` : emptyNote('No corporate structure entries returned.')}

      ${ubos.length ? `
      ${sub('C. Ultimate Beneficial Owners (UBOs)')}
      <table class="data-table">
        <thead><tr><th>Owner Name</th><th>Ownership %</th><th>Risk Flags</th></tr></thead>
        <tbody>${ubos.map(u => `
          <tr>
            <td style="font-weight:500">${val(u.ownerName)}</td>
            <td>${val(u.ownershipPercentage)}</td>
            <td>${u.riskFlags ? `<span class="flag-yes">${esc(u.riskFlags)}</span>` : '<span class="flag-no">None</span>'}</td>
          </tr>`).join('')}
        </tbody>
      </table>` : ''}
    `);

    // ── §2 — Business Profile & Criticality ─────────
    // serviceProductClassification: primaryServiceCategory, subcategory, naicsIndustryCode,
    //   strategicSupplierType, soleSource
    // criticalityFactors[]: factorName, rating, rationale
    // profile top-level: overallCriticalityTier

    const s2 = section('②', 'Business Profile & Criticality Assessment', `
      ${sub('A. Service / Product Classification')}
      <table class="kv-table">
        <tr><td class="kv-key">Primary Service Category</td><td class="kv-val">${val(spc.primaryServiceCategory)}</td></tr>
        <tr><td class="kv-key">Subcategory</td><td class="kv-val">${val(spc.subcategory)}</td></tr>
        <tr><td class="kv-key">NAICS / Industry Code</td><td class="kv-val">${val(spc.naicsIndustryCode)}</td></tr>
        <tr><td class="kv-key">Strategic vs Tactical</td><td class="kv-val">${val(spc.strategicSupplierType)}</td></tr>
        <tr><td class="kv-key">Sole Source?</td><td class="kv-val">${val(spc.soleSource)}</td></tr>
      </table>

      ${sub('B. Criticality Scoring')}
      <table class="kv-table" style="margin-bottom:${criticalityFactors.length ? '0.75rem' : '0'}">
        <tr><td class="kv-key">Overall Criticality Tier</td><td class="kv-val">${pill(overallCriticalityTier)}</td></tr>
      </table>
      ${criticalityFactors.length ? `
      <table class="data-table">
        <thead><tr><th>Factor Name</th><th>Rating (1–5)</th><th>Rationale</th></tr></thead>
        <tbody>${criticalityFactors.map(f => `
          <tr>
            <td style="font-weight:500">${val(f.factorName)}</td>
            <td>${val(f.rating)}</td>
            <td>${val(f.rationale)}</td>
          </tr>`).join('')}
        </tbody>
      </table>` : emptyNote('No criticality factor detail returned.')}
    `);

    // ── §3 — Capability Profile ──────────────────────
    // capabilities[]: capabilityDomain, description, inHouseOrOutsourced, location, capacityHighlights
    // technicalDepths[]: capabilityName, keySpecs, standardsSystems, redundancyDetails
    // operationalResilienceControls[]: controlArea, status, evidence, residualRisk

    const s3 = section('③', 'Capability Profile (Operational Capability Layer)', `
      ${sub('A. Core Capabilities')}
      ${capabilities.length ? `
      <table class="data-table">
        <thead>
          <tr>
            <th>Capability Domain</th>
            <th>Description</th>
            <th>In-House / Outsourced</th>
            <th>Location(s)</th>
            <th>Capacity Highlights</th>
          </tr>
        </thead>
        <tbody>${capabilities.map(r => `
          <tr>
            <td style="font-weight:500">${val(r.capabilityDomain)}</td>
            <td>${val(r.description)}</td>
            <td>${val(r.inHouseOrOutsourced)}</td>
            <td>${val(r.location)}</td>
            <td>${val(r.capacityHighlights)}</td>
          </tr>`).join('')}
        </tbody>
      </table>` : emptyNote('No capability data returned.')}

      ${sub('B. Technical Depth')}
      ${technicalDepths.length ? `
      <table class="data-table">
        <thead><tr><th>Capability</th><th>Key Specs</th><th>Standards / Systems</th><th>Redundancy Details</th></tr></thead>
        <tbody>${technicalDepths.map(r => `
          <tr>
            <td style="font-weight:500">${val(r.capabilityName)}</td>
            <td>${val(r.keySpecs)}</td>
            <td>${val(r.standardsSystems)}</td>
            <td>${val(r.redundancyDetails)}</td>
          </tr>`).join('')}
        </tbody>
      </table>` : emptyNote('No technical depth data returned.')}

      ${sub('C. Operational Resilience')}
      ${operationalResilienceControls.length ? `
      <table class="data-table">
        <thead><tr><th>Control Area</th><th>Status</th><th>Evidence</th><th>Residual Risk</th></tr></thead>
        <tbody>${operationalResilienceControls.map(r => `
          <tr>
            <td style="font-weight:500">${val(r.controlArea)}</td>
            <td>${val(r.status)}</td>
            <td>${val(r.evidence)}</td>
            <td>${pill(r.residualRisk)}</td>
          </tr>`).join('')}
        </tbody>
      </table>` : emptyNote('No operational resilience controls returned.')}
    `);

    // ── §4 — Risk Domain Assessment ──────────────────
    // riskAssessments[]: riskDomain, areaOrMetric, statusOrData, riskLevel, sourceOrEvidence
    // Group by riskDomain for the sub-section display

    const riskByDomain = {};
    riskAssessments.forEach(r => {
      const dom = r.riskDomain || 'Other';
      if (!riskByDomain[dom]) riskByDomain[dom] = [];
      riskByDomain[dom].push(r);
    });
    const riskDomainOrder = ['Financial', 'Compliance', 'Regulatory', 'ESG', 'Geopolitical', 'Cyber', 'Operational'];
    const riskDomainKeys  = [
      ...riskDomainOrder.filter(k => riskByDomain[k]),
      ...Object.keys(riskByDomain).filter(k => !riskDomainOrder.includes(k))
    ];

    const domainIcons = { Financial:'🔹', Compliance:'🔹', Regulatory:'🔹', ESG:'🔹', Geopolitical:'🔹', Cyber:'🔹', Operational:'🔹' };

    const s4 = section('④', 'Risk Domain Assessment (TPRM Domains)', `
      ${riskAssessments.length ? riskDomainKeys.map(dom => `
        ${sub(`${domainIcons[dom] || '🔹'} ${dom} Risk`)}
        <table class="data-table">
          <thead><tr><th>Area / Metric</th><th>Status / Data</th><th>Risk Level</th><th>Source / Evidence</th></tr></thead>
          <tbody>${riskByDomain[dom].map(r => `
            <tr>
              <td style="font-weight:500">${val(r.areaOrMetric)}</td>
              <td>${val(r.statusOrData)}</td>
              <td>${pill(r.riskLevel)}</td>
              <td>${val(r.sourceOrEvidence)}</td>
            </tr>`).join('')}
          </tbody>
        </table>`).join('') : emptyNote('No risk assessment data returned by LLM.')}
    `);

    // ── §5 — Inherent vs Residual Risk Summary ───────
    // inherentResidualRisks[]: riskDomain, inherentRisk, controlStrengthOrControlsPresent, residualRisk

    const s5 = section('⑤', 'Inherent vs Residual Risk Summary', `
      ${inherentResidualRisks.length ? `
      <table class="data-table">
        <thead>
          <tr>
            <th>Risk Domain</th>
            <th>Inherent Risk</th>
            <th>Controls Present / Strength</th>
            <th>Residual Risk</th>
          </tr>
        </thead>
        <tbody>${inherentResidualRisks.map(r => `
          <tr>
            <td style="font-weight:500">${val(r.riskDomain)}</td>
            <td>${pill(r.inherentRisk)}</td>
            <td>${val(r.controlStrengthOrControlsPresent)}</td>
            <td>${pill(r.residualRisk)}</td>
          </tr>`).join('')}
        </tbody>
      </table>` : emptyNote('No inherent / residual risk summary returned.')}
    `);

    // ── §6 — Sub-Third Party (4th Party) Exposure ────
    // fourthPartyExposures[]: category, details

    const s6 = section('⑥', 'Sub-Third Party (4th Party) Exposure', `
      ${fourthPartyExposures.length ? `
      <table class="data-table">
        <thead><tr><th>Category</th><th>Details</th></tr></thead>
        <tbody>${fourthPartyExposures.map(r => `
          <tr>
            <td style="font-weight:500">${val(r.category)}</td>
            <td>${val(r.details)}</td>
          </tr>`).join('')}
        </tbody>
      </table>` : emptyNote('No 4th-party exposure data returned.')}
    `);

    // ── §7 — Monitoring & Review Framework ───────────
    // monitoringFrameworks[]: area, monitoringFrequency, dataSource, owner

    const s7 = section('⑦', 'Monitoring & Review Framework', `
      ${monitoringFrameworks.length ? `
      <table class="data-table">
        <thead><tr><th>Area</th><th>Monitoring Frequency</th><th>Data Source</th><th>Owner</th></tr></thead>
        <tbody>${monitoringFrameworks.map(r => `
          <tr>
            <td style="font-weight:500">${val(r.area)}</td>
            <td>${val(r.monitoringFrequency)}</td>
            <td>${val(r.dataSource)}</td>
            <td>${val(r.owner)}</td>
          </tr>`).join('')}
        </tbody>
      </table>` : emptyNote('No monitoring framework data returned.')}
    `);

    // ── §8 — Overall Risk & Capability Rating ────────
    // profile top-level: compositeRiskScore, overallSupplierRiskTier, recommendedAction
    // domainWeightedScores[]: domain, weightPercentage, score, weightedTotal

    const s8 = section('⑧', 'Overall Risk & Capability Rating', `
      <table class="kv-table" style="margin-bottom:${domainWeightedScores.length ? '1rem' : '0'}">
        <tr><td class="kv-key">Composite Risk Score</td><td class="kv-val">${val(compositeRiskScore)}</td></tr>
        <tr><td class="kv-key">Overall Supplier Risk Tier</td><td class="kv-val">${pill(overallSupplierRiskTier)}</td></tr>
        <tr><td class="kv-key">Recommended Action</td><td class="kv-val" style="font-weight:500">${val(recommendedAction)}</td></tr>
      </table>
      ${domainWeightedScores.length ? `
      ${sub('Domain Weighted Scores')}
      <table class="data-table">
        <thead><tr><th>Domain</th><th>Weight %</th><th>Score</th><th>Weighted Total</th></tr></thead>
        <tbody>${domainWeightedScores.map(r => `
          <tr>
            <td style="font-weight:500">${val(r.domain)}</td>
            <td>${val(r.weightPercentage)}</td>
            <td>${val(r.score)}</td>
            <td>${val(r.weightedTotal)}</td>
          </tr>`).join('')}
        </tbody>
      </table>` : emptyNote('No domain weighted score data returned.')}
    `);

    // ── §9 — Mitigation & Remediation Plan ───────────
    // mitigationPlanItems[]: riskIdentified, mitigationAction, owner, deadlineDate, status

    const s9 = section('⑨', 'Mitigation & Remediation Plan', `
      ${mitigationPlanItems.length ? `
      <table class="data-table">
        <thead>
          <tr>
            <th>Risk Identified</th>
            <th>Mitigation Action</th>
            <th>Owner</th>
            <th>Deadline</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>${mitigationPlanItems.map(r => `
          <tr>
            <td style="font-weight:500">${val(r.riskIdentified)}</td>
            <td>${val(r.mitigationAction)}</td>
            <td>${val(r.owner)}</td>
            <td>${val(r.deadlineDate)}</td>
            <td>${val(r.status)}</td>
          </tr>`).join('')}
        </tbody>
      </table>` : emptyNote('No mitigation plan items returned.')}
    `);

    // ── §10 — Executive Summary ───────────────────────
    // profile top-level: executiveSummary (string, via StringOrStringArrayToStringDeserializer)

    const s10 = section('⑩', 'Executive Summary (Board / Audit-Ready)', `
      ${executiveSummary
        ? `<div style="font-size:0.8125rem;line-height:1.75;color:var(--foreground);
                       padding:1rem;background:var(--muted);border-radius:var(--radius)">
             ${esc(executiveSummary)}
           </div>`
        : emptyNote('No executive summary returned by LLM.')}
    `);

    const c = document.getElementById('structured-content');
    c.innerHTML = s0 + s1 + s2 + s3 + s4 + s5 + s6 + s7 + s8 + s9 + s10;
  }
</script>
</body>
</html>
            """;
        return ResponseEntity.ok().contentType(MediaType.TEXT_HTML).body(html);
    }
}
