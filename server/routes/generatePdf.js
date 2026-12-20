const express = require("express");
const puppeteer = require("puppeteer");

const router = express.Router();

// ── Persistent browser (launch once, reuse across requests) ────
let browser = null;

async function getBrowser() {
  if (browser && browser.connected) return browser;
  browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });
  browser.on("disconnected", () => { browser = null; });
  return browser;
}

// ── POST /api/generate-pdf ──────────────────────────────────────
// Body: { html: string, options?: { format, margin, printBackground } }
// Returns: application/pdf binary
router.post("/generate-pdf", async (req, res) => {
  const { html, options = {} } = req.body;

  if (!html || typeof html !== "string") {
    return res.status(400).json({ error: "`html` string is required" });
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

  let page;
  try {
    const b = await getBrowser();
    page = await b.newPage();

    // Set high-resolution viewport
    await page.setViewport({ width: 1200, height: 1600, deviceScaleFactor: 2 });

    // Load HTML and wait for network/fonts
    await page.setContent(html, { waitUntil: ["load", "networkidle0"], timeout: 15000 }).catch(() => {
      // Fallback if networkidle0 times out on some external scripts
    });

    // Ensure all web fonts are loaded
    await page.evaluateHandle("document.fonts.ready").catch(() => {});

    // Ensure Mermaid diagrams are rendered
    await page.evaluate(async () => {
      if (window.mermaid) {
        try {
          await window.mermaid.run();
        } catch (e) {
          console.warn("Mermaid render error:", e);
        }
      }
    });

    const pdfData = await page.pdf({
      format,
      landscape,
      printBackground,
      displayHeaderFooter,
      headerTemplate,
      footerTemplate,
      margin,
    });

    // Puppeteer v21+ returns Uint8Array — normalise to Buffer
    const pdfBuffer = Buffer.isBuffer(pdfData) ? pdfData : Buffer.from(pdfData);

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="document.pdf"',
      "Content-Length": pdfBuffer.length,
    });

    res.end(pdfBuffer);
  } catch (err) {
    console.error("[generate-pdf error]", err);
    res.status(500).json({ error: err.message || "PDF generation failed" });
  } finally {
    if (page && !page.isClosed()) await page.close();
  }
});

module.exports = router;

