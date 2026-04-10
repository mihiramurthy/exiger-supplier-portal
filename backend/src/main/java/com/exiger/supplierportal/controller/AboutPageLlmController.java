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

    @Operation(summary = "Generate profile from scrape + entity lookup + LLM", description = "Scrapes the site, derives a company name from the homepage <title> (brand-style segment after the last hyphen when present, else text before the first pipe), calls Exiger POST /entities/search with Basic Auth when ENTITY_RESOLUTION_* is set, merges JSON with optional externalSupplierDataJson, runs Gemini, and optionally saves profile/legal/UBO when save=true.")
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
              <title>About page generator — demo</title>
              <style>
                * { box-sizing: border-box; }
                body { font-family: system-ui, sans-serif; max-width: 960px; margin: 0 auto; padding: 2rem; background: #f0fdf4; }
                h1 { margin: 0 0 0.5rem; font-size: 1.75rem; }
                .subtitle { color: #166534; margin-bottom: 0.75rem; font-size: 0.95rem; }
                .linkbar { background: #ecfdf5; border: 1px solid #86efac; border-radius: 8px; padding: 0.75rem 1rem; margin-bottom: 1.25rem; font-size: 0.9rem; }
                .linkbar strong { color: #14532d; margin-right: 0.5rem; }
                .linkbar a { color: #047857; font-weight: 500; margin-right: 0.35rem; }
                .linkbar a:hover { text-decoration: underline; }
                .sep { color: #6b7280; margin: 0 0.35rem; }
                .this-url { font-size: 0.8rem; color: #4b5563; word-break: break-all; margin-top: 0.5rem; }
                .card { background: #fff; border-radius: 8px; padding: 1.5rem; margin-bottom: 1.5rem; box-shadow: 0 1px 3px rgba(0,0,0,0.08); border: 1px solid #bbf7d0; }
                label { display: block; font-weight: 500; margin-bottom: 0.35rem; color: #14532d; }
                input[type="url"], input[type="text"], input[type="number"], textarea {
                  padding: 0.5rem 0.75rem; border: 1px solid #86efac; border-radius: 6px; font-size: 0.95rem; width: 100%;
                }
                textarea { min-height: 100px; font-family: ui-monospace, monospace; font-size: 0.8rem; }
                .row { margin: 1rem 0; }
                button { padding: 0.5rem 1rem; background: #059669; color: #fff; border: none; border-radius: 6px; font-weight: 500; cursor: pointer; }
                button:hover { background: #047857; }
                button:disabled { opacity: 0.6; cursor: not-allowed; }
                .error { background: #fef2f2; color: #b91c1c; padding: 1rem; border-radius: 6px; margin-bottom: 1rem; border: 1px solid #fecaca; }
                .hint { font-size: 0.8rem; color: #6b7280; margin-top: 0.25rem; }
                pre { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 1rem; overflow: auto; max-height: 70vh; font-size: 0.75rem; line-height: 1.4; white-space: pre-wrap; word-break: break-word; }
              </style>
            </head>
            <body>
              <h1>About page generator</h1>
              <p class="subtitle">Flow: scrape → <strong>entity resolution</strong> (company name from the homepage <code>&lt;title&gt;</code>: prefers the segment after the last <code> - </code> / dash when it looks like a real name, otherwise the text before the first <code> | </code>; HTML entities decoded) → <strong>Gemini</strong>. Set <code>ENTITY_RESOLUTION_*</code> and <code>GEMINI_API_KEY</code> in <code>.env</code>. Optional <strong>Save</strong> writes profile, legal identity, and UBOs.</p>
              <div class="linkbar">
                <strong>Links</strong>
                <a href="/swagger-ui.html">Supplier Portal API (Swagger)</a>
                <span class="sep">·</span>
                <a href="https://entity-res-prod.oneexiger.com/lookup/v1/swagger-ui/index.html" target="_blank" rel="noopener noreferrer">Entity Resolution API (Swagger)</a>
                <p class="this-url" id="demoSelfLink"></p>
              </div>
              <div class="card">
                <form id="form">
                  <div class="row">
                    <label for="supplierId">Supplier ID</label>
                    <input type="text" id="supplierId" name="supplierId" value="demo-supplier-1" required>
                  </div>
                  <div class="row">
                    <label for="startUrl">Start URL</label>
                    <input type="url" id="startUrl" name="startUrl" value="https://www.gsmwinc.com/" required>
                    <p class="hint">Example <code>gsmwinc.com</code>: title ends with <code>… - General Stamping &amp; Metalworks</code>, so lookup uses that brand string (not the SEO prefix before the pipe).</p>
                  </div>
                  <div class="row">
                    <label for="pageLimit">Max pages to scrape</label>
                    <input type="number" id="pageLimit" name="pageLimit" min="1" max="100" value="3">
                    <p class="hint">Lower is faster for testing (fewer pages → smaller prompt).</p>
                  </div>
                  <div class="row">
                    <label for="external">Additional external JSON (optional)</label>
                    <textarea id="external" name="external" placeholder='{"source":"manual","notes":"optional"}'></textarea>
                  </div>
                  <div class="row">
                    <input type="checkbox" id="save" name="save">
                    <label for="save" style="display:inline;margin:0">Save profile + legal identity + UBOs to database</label>
                  </div>
                  <button type="submit" id="btn">Generate profile</button>
                </form>
              </div>
              <div id="error" class="error" style="display:none"></div>
              <div id="out" style="display:none" class="card">
                <label>Response JSON</label>
                <pre id="json"></pre>
              </div>
              <script>
                (function() {
                  var el = document.getElementById('demoSelfLink');
                  if (el) el.textContent = 'This demo: ' + window.location.href;
                })();
                document.getElementById('form').onsubmit = async function(e) {
                  e.preventDefault();
                  var supplierId = document.getElementById('supplierId').value.trim();
                  var startUrl = document.getElementById('startUrl').value.trim();
                  var pageLimit = parseInt(document.getElementById('pageLimit').value, 10) || 3;
                  var ext = document.getElementById('external').value.trim();
                  var save = document.getElementById('save').checked;
                  var btn = document.getElementById('btn');
                  var errEl = document.getElementById('error');
                  var outEl = document.getElementById('out');
                  errEl.style.display = 'none';
                  outEl.style.display = 'none';
                  btn.disabled = true;
                  btn.textContent = 'Scrape + entity lookup + Gemini…';
                  var body = { supplierId: supplierId, startUrl: startUrl, pageLimit: pageLimit, save: save };
                  if (ext) { try { JSON.parse(ext); body.externalSupplierDataJson = ext; } catch (x) { errEl.textContent = 'External data must be valid JSON.'; errEl.style.display = 'block'; btn.disabled = false; btn.textContent = 'Generate profile'; return; } }
                  try {
                    var r = await fetch('/api/about-page/generate', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(body)
                    });
                    var data = await r.json();
                    if (!r.ok) {
                      errEl.textContent = data.message || ('HTTP ' + r.status);
                      errEl.style.display = 'block';
                      return;
                    }
                    document.getElementById('json').textContent = JSON.stringify(data, null, 2);
                    outEl.style.display = 'block';
                  } catch (err) {
                    errEl.textContent = err.message || 'Request failed';
                    errEl.style.display = 'block';
                  } finally {
                    btn.disabled = false;
                    btn.textContent = 'Generate profile';
                  }
                };
              </script>
            </body>
            </html>
            """;
        return ResponseEntity.ok().contentType(MediaType.TEXT_HTML).body(html);
    }
}
