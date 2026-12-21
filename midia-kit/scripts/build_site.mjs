#!/usr/bin/env node
/**
 * Gera a pasta midia-kit/dist/ pronta para deploy (GitHub Pages) e geração do PDF.
 *
 * Segurança:
 * - Injeta endpoint/chave do formulário comercial e e-mail comercial opcional (para o PDF)
 *   APENAS a partir de variáveis de ambiente (GitHub Secrets) no momento do build.
 * - Nenhum segredo ou contato é gravado nos arquivos versionados do repositório.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(ROOT_DIR, "..");
const DIST_DIR = path.join(ROOT_DIR, "dist");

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

function main() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST_DIR, "data"), { recursive: true });

  const templateHtml = fs.readFileSync(path.join(ROOT_DIR, "index.html"), "utf8");

  const configReplacements = {
    "__COMMERCIAL_FORM_ENDPOINT__": escapeForJsonString(process.env.COMMERCIAL_FORM_ENDPOINT?.trim() || ""),
    "__COMMERCIAL_FORM_ACCESS_KEY__": escapeForJsonString(process.env.COMMERCIAL_FORM_ACCESS_KEY?.trim() || ""),
    "__COMMERCIAL_EMAIL_PDF__": escapeForJsonString(process.env.COMMERCIAL_EMAIL_PDF?.trim() || ""),
    "__MEDIAKIT_PUBLIC_URL__": escapeForJsonString(process.env.MEDIAKIT_PUBLIC_URL?.trim() || "")
  };

  let builtHtml = templateHtml;
  for (const [token, value] of Object.entries(configReplacements)) {
    builtHtml = builtHtml.split(token).join(value);
  }

  fs.writeFileSync(path.join(DIST_DIR, "index.html"), builtHtml, "utf8");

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

  // Copia o snapshot de métricas (somente o metrics.json público, sem arquivos internos)
  copyIfExists(
    path.join(ROOT_DIR, "data", "metrics.json"),
    path.join(DIST_DIR, "data", "metrics.json")
  );

  // Copia assets compartilhados do link-na-bio (avatar e logos dos parceiros), se existirem
  copyIfExists(
    path.join(REPO_ROOT, "link-na-bio", "assets"),
    path.join(DIST_DIR, "assets")
  );

  const hasFormEndpoint = Boolean(process.env.COMMERCIAL_FORM_ENDPOINT?.trim());
  console.log(
    `[OK] Build gerado em midia-kit/dist/ (formulário configurado via Secret: ${hasFormEndpoint ? "sim" : "não — modo prévia"})`
  );
}

main();
