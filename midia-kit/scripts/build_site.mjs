#!/usr/bin/env node
/**
 * Gera a pasta midia-kit/dist/ pronta para deploy (GitHub Pages) e geração do PDF.
 *
 * Segurança & Privacidade:
 * - Injeta endpoint/chave do formulário comercial e e-mail comercial opcional (para o PDF)
 *   APENAS a partir de variáveis de ambiente (GitHub Secrets) no momento do build.
 * - Nenhum segredo ou contato é gravado nos arquivos versionados do repositório.
 * - Baixa no momento do build as miniaturas dos Vídeos em Destaque para dist/assets/thumbs/,
 *   evitando conexões automáticas do navegador dos visitantes com CDNs externos antes do clique
 *   e eliminando falhas por expiração de URLs temporárias das redes sociais.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(ROOT_DIR, "..");
const DIST_DIR = path.join(ROOT_DIR, "dist");

const STATIC_FEATURED_THUMBS = {
  yt_VSvJsgxGXBc: "https://i.ytimg.com/vi/VSvJsgxGXBc/hqdefault.jpg"
};

const ALLOWED_THUMB_SUFFIXES = [
  ".ytimg.com",
  ".cdninstagram.com",
  ".fbcdn.net",
  ".tiktokcdn.com",
  ".tiktokcdn-us.com",
  ".tiktokcdn-eu.com",
  ".ibyteimg.com",
  ".ibytedtos.com",
  ".musical.ly"
];

const SAFE_IMAGE_EXT = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/gif": ".gif"
};

function copyIfExists(src, dest) {
  if (!fs.existsSync(src)) return false;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(src, dest, {
    recursive: true,
    filter: (item) => !item.endsWith("README.md") && !item.endsWith(".gitkeep")
  });
  return true;
}

function escapeForJsonString(value) {
  return JSON.stringify(value || "").slice(1, -1);
}

function applyReplacements(source, replacements) {
  let out = source;
  for (const [token, value] of Object.entries(replacements)) {
    out = out.split(token).join(value);
  }
  return out;
}

function sanitizeThumbUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return null;
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== "https:") return null;
    const host = u.hostname.toLowerCase();
    const ok = ALLOWED_THUMB_SUFFIXES.some(
      (suffix) => host === suffix.slice(1) || host.endsWith(suffix)
    );
    return ok ? u.toString() : null;
  } catch {
    return null;
  }
}

const MIN_THUMB_BYTES = 200;
const MAX_THUMB_BYTES = 5 * 1024 * 1024;

async function readStreamWithLimit(bodyStream, maxBytes, onAbort) {
  if (!bodyStream || typeof bodyStream.getReader !== "function") return null;
  const reader = bodyStream.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        onAbort();
        await reader.cancel().catch(() => {});
        return null;
      }
      chunks.push(Buffer.from(value));
    }
    return Buffer.concat(chunks, total);
  } finally {
    reader.releaseLock();
  }
}

async function downloadThumbToDist(key, rawUrl, thumbsDir) {
  if (!/^[A-Za-z0-9_-]{1,48}$/.test(key)) return null;
  const safeUrl = sanitizeThumbUrl(rawUrl);
  if (!safeUrl) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(safeUrl, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        Accept: "image/webp,image/jpeg,image/png,image/*;q=0.8"
      }
    });
    if (!res.ok) return null;
    if (!res.url || !sanitizeThumbUrl(res.url)) return null;

    const declaredLength = Number(res.headers.get("content-length") || 0);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_THUMB_BYTES) {
      controller.abort();
      return null;
    }

    const rawCt = (res.headers.get("content-type") || "").toLowerCase().split(";")[0].trim();
    const ext = SAFE_IMAGE_EXT[rawCt];
    if (!ext) {
      controller.abort();
      return null;
    }

    const buf = await readStreamWithLimit(res.body, MAX_THUMB_BYTES, () => controller.abort());
    if (!buf || buf.length < MIN_THUMB_BYTES || buf.length > MAX_THUMB_BYTES) return null;

    const fileName = `${key}${ext}`;
    fs.mkdirSync(thumbsDir, { recursive: true });
    fs.writeFileSync(path.join(thumbsDir, fileName), buf);
    return `assets/thumbs/${fileName}`;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function buildPublicMetricsWithLocalThumbs() {
  const srcMetricsPath = path.join(ROOT_DIR, "data", "metrics.json");
  if (!fs.existsSync(srcMetricsPath)) return;

  let metrics = {};
  try {
    metrics = JSON.parse(fs.readFileSync(srcMetricsPath, "utf8"));
  } catch {
    copyIfExists(srcMetricsPath, path.join(DIST_DIR, "data", "metrics.json"));
    return;
  }

  const candidates = new Map();
  for (const [k, url] of Object.entries(STATIC_FEATURED_THUMBS)) {
    candidates.set(k, url);
  }
  if (metrics?.featuredVideosMeta && typeof metrics.featuredVideosMeta === "object") {
    for (const [k, entry] of Object.entries(metrics.featuredVideosMeta)) {
      if (entry?.thumbUrl) {
        candidates.set(k, entry.thumbUrl);
      }
    }
  }

  const thumbsDir = path.join(DIST_DIR, "assets", "thumbs");
  const localThumbs = {};

  await Promise.all(
    [...candidates.entries()].map(async ([key, url]) => {
      const relPath = await downloadThumbToDist(key, url, thumbsDir);
      if (relPath) {
        localThumbs[key] = relPath;
      }
    })
  );

  const sanitizedFeaturedMeta = {};
  if (metrics?.featuredVideosMeta && typeof metrics.featuredVideosMeta === "object") {
    for (const [k, entry] of Object.entries(metrics.featuredVideosMeta)) {
      sanitizedFeaturedMeta[k] = {
        title: typeof entry?.title === "string" ? entry.title : null
      };
    }
  }

  const distMetrics = {
    ...metrics,
    featuredVideosMeta: sanitizedFeaturedMeta,
    localThumbs
  };

  fs.writeFileSync(
    path.join(DIST_DIR, "data", "metrics.json"),
    `${JSON.stringify(distMetrics, null, 2)}\n`,
    "utf8"
  );

  const downloadedCount = Object.keys(localThumbs).length;
  console.log(
    `[Thumbs] ${downloadedCount}/${candidates.size} miniaturas cacheadas localmente em dist/assets/thumbs/`
  );
}

async function main() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST_DIR, "data"), { recursive: true });

  const configReplacements = {
    "__COMMERCIAL_FORM_ENDPOINT__": escapeForJsonString(process.env.COMMERCIAL_FORM_ENDPOINT?.trim() || ""),
    "__COMMERCIAL_FORM_ACCESS_KEY__": escapeForJsonString(process.env.COMMERCIAL_FORM_ACCESS_KEY?.trim() || ""),
    "__COMMERCIAL_EMAIL_PDF__": escapeForJsonString(process.env.COMMERCIAL_EMAIL_PDF?.trim() || ""),
    "__MEDIAKIT_PUBLIC_URL__": escapeForJsonString(process.env.MEDIAKIT_PUBLIC_URL?.trim() || "")
  };

  const templateHtml = fs.readFileSync(path.join(ROOT_DIR, "index.html"), "utf8");
  fs.writeFileSync(
    path.join(DIST_DIR, "index.html"),
    applyReplacements(templateHtml, configReplacements),
    "utf8"
  );

  const appJsPath = path.join(ROOT_DIR, "app.js");
  if (fs.existsSync(appJsPath)) {
    const templateAppJs = fs.readFileSync(appJsPath, "utf8");
    fs.writeFileSync(
      path.join(DIST_DIR, "app.js"),
      applyReplacements(templateAppJs, configReplacements),
      "utf8"
    );
  }

  copyIfExists(path.join(ROOT_DIR, "theme.js"), path.join(DIST_DIR, "theme.js"));

  // Copia páginas legais (Termos de Uso e Política de Privacidade)
  for (const legalPage of ["termos.html", "privacidade.html"]) {
    copyIfExists(path.join(ROOT_DIR, legalPage), path.join(DIST_DIR, legalPage));
  }

  // Copia arquivos de verificação de domínio/URL (ex.: TikTok URL prefix signature)
  for (const entry of fs.readdirSync(ROOT_DIR)) {
    if (/^tiktok.*\.txt$/i.test(entry)) {
      copyIfExists(path.join(ROOT_DIR, entry), path.join(DIST_DIR, entry));
    }
  }

  // Copia assets compartilhados do link-na-bio (fontes locais, avatar e logos dos parceiros)
  copyIfExists(
    path.join(REPO_ROOT, "link-na-bio", "assets"),
    path.join(DIST_DIR, "assets")
  );

  // Gera dist/data/metrics.json higienizado e baixa miniaturas estáticas para dist/assets/thumbs/
  await buildPublicMetricsWithLocalThumbs();

  const hasFormEndpoint = Boolean(process.env.COMMERCIAL_FORM_ENDPOINT?.trim());
  console.log(
    `[OK] Build gerado em midia-kit/dist/ (formulário configurado via Secret: ${hasFormEndpoint ? "sim" : "não — modo prévia"})`
  );
}

main().catch((err) => {
  console.error("[ERRO] build_site.mjs:", err);
  process.exit(1);
});
