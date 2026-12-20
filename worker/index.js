// Cloudflare Worker: serves the built app (dist/) and generates PDFs with
// Cloudflare Browser Run. Replaces server/ when deployed.
//
// Free-plan limits shape this code: a new browser may start only once every
// 20 seconds, and every second a browser stays open counts toward 10 minutes
// a day. So a multi-PDF export reuses one browser (the client sends
// keepOpen: true on every request but the last) and the last request closes it.
import puppeteer from "@cloudflare/puppeteer";

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Reuse an open browser nobody is connected to; otherwise start one.
// Right after the previous request disconnects, Cloudflare still reports its
// browser as connected for a moment. The client sends one request at a time,
// so a busy browser is about to be free: wait for it rather than launching
// (launching again within 20 s is rate-limited on the free plan).
async function getBrowser(env) {
  for (let attempt = 0; attempt < 8; attempt++) {
    let sessions = [];
    try {
      sessions = await puppeteer.sessions(env.BROWSER);
    } catch {
      break; // listing failed: fall through to launch
    }
    for (const s of sessions) {
      if (s.connectionId) continue; // still marked as in use
      try {
        return await puppeteer.connect(env.BROWSER, s.sessionId);
      } catch {
        /* closed in the meantime: try the next one */
      }
    }
    if (sessions.length === 0) break; // nothing to wait for
    await sleep(500);
  }
  return puppeteer.launch(env.BROWSER);
}

const isRateLimit = (err) => /429|rate limit|too many/i.test(String(err?.message ?? err));

async function generatePdf(request, env) {
  // Only this app's own pages may call the endpoint.
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) {
    return json(403, { error: "Forbidden" });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: "Invalid JSON body" });
  }
  const { html, options = {}, keepOpen = false } = body;
  if (!html || typeof html !== "string") {
    return json(400, { error: "`html` string is required" });
  }

  const {
    format = "A4",
    landscape = false,
    printBackground = true,
    displayHeaderFooter = false,
    headerTemplate = "<div></div>",
    footerTemplate = "<div></div>",
    margin = { top: "0", right: "0", bottom: "0", left: "0" },
  } = options;

  let browser;
  try {
    browser = await getBrowser(env);
  } catch (err) {
    if (isRateLimit(err)) {
      return json(429, { error: "Browser limit reached, retry shortly", detail: String(err.message ?? err) });
    }
    return json(500, { error: `Could not start browser: ${err.message ?? err}` });
  }

  let page;
  try {
    page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 1600, deviceScaleFactor: 2 });

    // Wait for fonts, KaTeX CSS and the Mermaid script from the CDN
    await page
      .setContent(html, { waitUntil: ["load", "networkidle0"], timeout: 15000 })
      .catch(() => {});
    await page.evaluate(() => document.fonts.ready).catch(() => {});
    await page.evaluate(async () => {
      if (window.mermaid) {
        try {
          await window.mermaid.run();
        } catch (e) {
          console.warn("Mermaid render error:", e);
        }
      }
    });

    const pdf = await page.pdf({
      format,
      landscape,
      printBackground,
      displayHeaderFooter,
      headerTemplate,
      footerTemplate,
      margin,
    });

    return new Response(pdf, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="document.pdf"',
      },
    });
  } catch (err) {
    console.error("[generate-pdf error]", err);
    return json(500, { error: err.message || "PDF generation failed" });
  } finally {
    if (page) await page.close().catch(() => {});
    // Close when this was the last PDF of the export so idle time is not
    // billed; otherwise leave it for the next request (it closes on its own
    // after 60 s of inactivity if that request never comes).
    if (keepOpen) await browser.disconnect().catch(() => {});
    else await browser.close().catch(() => {});
  }
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/generate-pdf") {
      if (request.method !== "POST") return json(405, { error: "Use POST" });
      return generatePdf(request, env);
    }
    if (pathname === "/health") {
      return json(200, { status: "ok", timestamp: new Date().toISOString() });
    }
    if (pathname.startsWith("/api/")) return json(404, { error: "Route not found" });
    return env.ASSETS.fetch(request);
  },
};
