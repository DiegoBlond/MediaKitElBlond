#!/usr/bin/env node
/**
 * Renderiza midia-kit/dist/index.html?pdf=1 em tema claro limpo (A4) via Playwright
 * e exporta para midia-kit/dist/midiakit.pdf + link-na-bio/midiakit.pdf.
 *
 * Requisito (no CI ou local): pacote `playwright` instalado com Chromium.
 */

import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(ROOT_DIR, "..");
const DIST_DIR = path.join(ROOT_DIR, "dist");
const OUTPUT_PDF_DIST = path.join(DIST_DIR, "midiakit.pdf");
const OUTPUT_PDF_LINK_BIO = path.join(REPO_ROOT, "link-na-bio", "midiakit.pdf");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".txt": "text/plain; charset=utf-8"
};

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || "/").split("?")[0];
      const safeRel = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, "");
      const target = path.join(rootDir, safeRel === "/" || safeRel === "\\" ? "index.html" : safeRel);

      if (!target.startsWith(rootDir) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }

      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
      fs.createReadStream(target).pipe(res);
    });

    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, port });
    });
  });
}

async function main() {
  if (!fs.existsSync(path.join(DIST_DIR, "index.html"))) {
    throw new Error("midia-kit/dist/index.html não encontrado. Execute build_site.mjs antes.");
  }

  let playwright;
  try {
    playwright = await import("playwright");
  } catch {
    throw new Error(
      "Playwright não encontrado. Instale via `npm install --no-save playwright && npx playwright install chromium`."
    );
  }

  const { server, port } = await startStaticServer(DIST_DIR);
  const browser = await playwright.chromium.launch();

  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 1697 } });
    await page.goto(`http://127.0.0.1:${port}/index.html?pdf=1`, {
      waitUntil: "networkidle",
      timeout: 30000
    });

    // Aguarda carregamento de fontes e finalização do hydration de metrics.json
    await page.evaluate(async () => {
      if (document.fonts?.ready) await document.fonts.ready;
    });
    await page.waitForSelector("body[data-hydrated='true']", { timeout: 10000 });
    await page.emulateMedia({ media: "print" });

    await page.pdf({
      path: OUTPUT_PDF_DIST,
      format: "A4",
      printBackground: true,
      margin: { top: "12mm", right: "12mm", bottom: "12mm", left: "12mm" }
    });

    fs.mkdirSync(path.dirname(OUTPUT_PDF_LINK_BIO), { recursive: true });
    fs.copyFileSync(OUTPUT_PDF_DIST, OUTPUT_PDF_LINK_BIO);

    console.log(`[OK] PDF gerado em midia-kit/dist/midiakit.pdf e sincronizado em link-na-bio/midiakit.pdf`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error("[ERRO] generate_pdf.mjs:", err.message);
  process.exit(1);
});
