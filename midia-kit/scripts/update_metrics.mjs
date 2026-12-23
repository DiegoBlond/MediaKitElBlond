#!/usr/bin/env node
/**
 * Atualiza midia-kit/data/metrics.json de forma segura e resiliente.
 *
 * Princípios:
 * - Zero chaves hardcoded: lê exclusivamente de variáveis de ambiente (GitHub Secrets).
 * - Nunca zera métricas válidas se uma API falhar: preserva o último snapshot válido ou fallback manual.
 * - Fase 1:
 *   - YouTube Data API v3 (inscritos, visualizações totais, nº de vídeos)
 *   - Instagram Graph API (seguidores, publicações, alcance 28d e demografia via instagram_manage_insights)
 * - Fase 2:
 *   - TikTok Display API v2 (seguidores, curtidas totais, nº de vídeos via user.info.stats + rotação segura de refresh token)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const MANUAL_PATH = path.join(ROOT_DIR, "data", "manual_metrics.json");
const METRICS_PATH = path.join(ROOT_DIR, "data", "metrics.json");

const META_API_VERSION = process.env.META_API_VERSION || "v22.0";

// IDs públicos das 19 mesas de RPG + vídeo em destaque no YouTube para ordenação automática por data real
const TRACKED_YT_VIDEO_IDS = [
  "ZFNWLsJij4c", "yPW6yH5Mr4Y", "kyCnlkWil5k", "VTZbbesMp0A",
  "DibdKSn5X4I", "DgBnkRo_vg4", "RxOWdt8dLi4", "_ovQtOOOxw4",
  "B-pqQ6WEWzs", "N9En3kJWm5k", "6KbZKXXdIhw", "HoNuBkD4GxI",
  "zoQM8bbTh2U", "vpRYFvggGfI", "j-gR3wgX6UI", "kBBSd7xvlsM",
  "kKtZocw2NLE", "pufZyEub-ec", "7HYwu6K7nyg", "VSvJsgxGXBc"
];

const FEATURED_IG_SHORTCODES = ["DhAoDnKtwTD", "DgucCcoREaG", "DaxQXtRpDcQ"];
const FEATURED_TIKTOK_URL = "https://www.tiktok.com/@elblond_oficial/video/7707231585724321032";

function readJsonSafe(filePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function toPositiveNumberOrNull(value) {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

function pickBestValue(apiValue, previousValue, manualValue) {
  if (toPositiveNumberOrNull(apiValue) !== null) return Number(apiValue);
  if (toPositiveNumberOrNull(previousValue) !== null) return Number(previousValue);
  if (toPositiveNumberOrNull(manualValue) !== null) return Number(manualValue);
  return null;
}

function pickBestText(apiText, previousText, manualText) {
  if (typeof apiText === "string" && apiText.trim()) return apiText.trim();
  if (typeof previousText === "string" && previousText.trim()) return previousText.trim();
  if (typeof manualText === "string" && manualText.trim()) return manualText.trim();
  return null;
}

function pickBestArray(apiArr, previousArr, manualArr) {
  if (Array.isArray(apiArr) && apiArr.length > 0) return apiArr;
  if (Array.isArray(previousArr) && previousArr.length > 0) return previousArr;
  if (Array.isArray(manualArr) && manualArr.length > 0) return manualArr;
  return [];
}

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

function writeGithubOutput(name, value) {
  const outputPath = process.env.GITHUB_OUTPUT;
  if (!outputPath || !value) return;
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(String(name))) return;
  const cleanValue = String(value).replace(/[\r\n]/g, "").trim();
  if (!cleanValue) return;
  fs.appendFileSync(outputPath, `${name}=${cleanValue}\n`, "utf8");
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = { raw: text };
    }
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${JSON.stringify(json).slice(0, 300)}`);
    }
    return json;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fase 1A — YouTube Data API v3 (channels.list?part=statistics)
 * Requer Secrets: YT_API_KEY, YT_CHANNEL_ID
 */
async function updateYouTube(prev, manual) {
  const apiKey = process.env.YT_API_KEY?.trim();
  const channelId = process.env.YT_CHANNEL_ID?.trim();

  if (!apiKey || !channelId) {
    console.log("[YouTube] Secrets YT_API_KEY/YT_CHANNEL_ID não configurados; mantendo fallback.");
    return {
      source: prev?.source === "api" ? "api" : "manual",
      status: prev?.source === "api" ? "cached" : "pending_config",
      lastSuccessAt: prev?.lastSuccessAt ?? null,
      subscribers: pickBestValue(null, prev?.subscribers, manual?.subscribers),
      totalViews: pickBestValue(null, prev?.totalViews, manual?.totalViews),
      videos: pickBestValue(null, prev?.videos, manual?.videos)
    };
  }

  try {
    const url = new URL("https://youtube.googleapis.com/youtube/v3/channels");
    url.searchParams.set("part", "statistics");
    url.searchParams.set("id", channelId);
    url.searchParams.set("key", apiKey);

    const payload = await fetchJsonWithTimeout(url.toString());
    const stats = payload?.items?.[0]?.statistics;

    if (!stats) {
      throw new Error("Canal não encontrado ou sem objeto statistics na resposta.");
    }

    const subscribers = stats.hiddenSubscriberCount
      ? null
      : toPositiveNumberOrNull(stats.subscriberCount);
    const totalViews = toPositiveNumberOrNull(stats.viewCount);
    const videos = toPositiveNumberOrNull(stats.videoCount);

    console.log(
      `[YouTube] OK -> inscritos=${subscribers ?? "oculto"}, views=${totalViews ?? "n/a"}, vídeos=${videos ?? "n/a"}`
    );

    return {
      source: "api",
      status: "ok",
      lastSuccessAt: new Date().toISOString(),
      subscribers: pickBestValue(subscribers, prev?.subscribers, manual?.subscribers),
      totalViews: pickBestValue(totalViews, prev?.totalViews, manual?.totalViews),
      videos: pickBestValue(videos, prev?.videos, manual?.videos)
    };
  } catch (err) {
    console.warn(`[YouTube] Falha na API (preservando último dado válido): ${err.message}`);
    return {
      source: prev?.source === "api" ? "api" : "manual",
      status: "fallback_after_error",
      lastSuccessAt: prev?.lastSuccessAt ?? null,
      subscribers: pickBestValue(null, prev?.subscribers, manual?.subscribers),
      totalViews: pickBestValue(null, prev?.totalViews, manual?.totalViews),
      videos: pickBestValue(null, prev?.videos, manual?.videos)
    };
  }
}

/**
 * Opcional — Renovação automática de long-lived token (60 dias).
 * Para System User Tokens permanentes (Never), basta manter IG_REFRESH_TOKEN_ENABLED=false.
 */
async function tryRefreshInstagramToken(currentToken) {
  if (process.env.IG_REFRESH_TOKEN_ENABLED !== "true") return currentToken;
  const appId = process.env.META_APP_ID?.trim();
  const appSecret = process.env.META_APP_SECRET?.trim();
  if (!appId || !appSecret) return currentToken;

  try {
    const url = new URL(`https://graph.facebook.com/${META_API_VERSION}/oauth/access_token`);
    url.searchParams.set("grant_type", "fb_exchange_token");
    url.searchParams.set("client_id", appId);
    url.searchParams.set("client_secret", appSecret);
    url.searchParams.set("fb_exchange_token", currentToken);

    const data = await fetchJsonWithTimeout(url.toString());
    if (data?.access_token && data.access_token !== currentToken) {
      console.log(`::add-mask::${data.access_token}`);
      writeGithubOutput("refreshed_ig_token", data.access_token);
      console.log("[Instagram] Token renovado com sucesso.");
      return data.access_token;
    }
  } catch (err) {
    console.warn(`[Instagram] Renovação de token ignorada/falhou (seguindo com atual): ${err.message}`);
  }
  return currentToken;
}

function extractBreakdownResults(payload) {
  const results = payload?.data?.[0]?.total_value?.breakdowns?.[0]?.results;
  if (!Array.isArray(results) || results.length === 0) return [];
  return results
    .map((item) => ({
      label: Array.isArray(item?.dimension_values) ? item.dimension_values.join(" ") : "",
      value: Number(item?.value || 0)
    }))
    .filter((item) => item.label && item.value > 0)
    .sort((a, b) => b.value - a.value);
}

function summarizeAge(results) {
  if (!results.length) return null;
  const total = results.reduce((sum, r) => sum + r.value, 0);
  if (!total) return null;
  const top2 = results.slice(0, 2);
  const pct = Math.round((top2.reduce((s, r) => s + r.value, 0) / total) * 100);
  const labels = top2.map((r) => r.label.replace("-", "–")).join(" e ");
  return `${labels} anos (${pct}%)`;
}

function summarizeGender(results) {
  if (!results.length) return null;
  const total = results.reduce((sum, r) => sum + r.value, 0);
  if (!total) return null;
  const names = { M: "Masc.", F: "Fem.", U: "Não inf." };
  return results
    .map((r) => {
      const pct = Math.round((r.value / total) * 100);
      return { name: names[r.label] || r.label, pct };
    })
    .filter((item) => item.pct >= 1)
    .slice(0, 3)
    .map((item) => `${item.pct}% ${item.name}`)
    .join(" • ");
}

function summarizeCities(results) {
  if (!results.length) return null;
  return results
    .slice(0, 3)
    .map((r) => r.label.split(",")[0].trim())
    .join(", ");
}

function buildAgeBreakdown(results) {
  if (!results.length) return [];
  const total = results.reduce((sum, r) => sum + r.value, 0);
  if (!total) return [];
  return results
    .map((r) => ({
      label: r.label.replace("-", "–"),
      pct: Math.round((r.value / total) * 100)
    }))
    .filter((item) => item.pct >= 1)
    .slice(0, 5);
}

function buildGenderBreakdown(results) {
  if (!results.length) return [];
  const total = results.reduce((sum, r) => sum + r.value, 0);
  if (!total) return [];
  const labels = {
    M: { label: "Masculino", short: "Masc." },
    F: { label: "Feminino", short: "Fem." },
    U: { label: "Não informado", short: "Não inf." }
  };
  return results
    .map((r) => {
      const info = labels[r.label] || { label: r.label, short: r.label };
      return {
        label: info.label,
        short: info.short,
        pct: Math.round((r.value / total) * 100)
      };
    })
    .filter((item) => item.pct >= 1)
    .slice(0, 3);
}

function buildCityBreakdown(results) {
  if (!results.length) return [];
  const total = results.reduce((sum, r) => sum + r.value, 0);
  if (!total) return [];
  return results
    .slice(0, 5)
    .map((r) => ({
      label: r.label.split(",")[0].trim(),
      pct: Math.max(1, Math.round((r.value / total) * 100))
    }));
}

async function fetchInstagramInsights(userId, accessToken) {
  const out = {
    monthlyReach: null,
    ageRange: null,
    genderSplit: null,
    topLocations: null,
    ageBreakdown: [],
    genderBreakdown: [],
    cityBreakdown: []
  };

  // 1) Alcance últimos 28 dias
  try {
    const until = Math.floor(Date.now() / 1000);
    const since = until - 28 * 24 * 60 * 60;
    const reachUrl = new URL(`https://graph.facebook.com/${META_API_VERSION}/${encodeURIComponent(userId)}/insights`);
    reachUrl.searchParams.set("metric", "reach");
    reachUrl.searchParams.set("period", "day");
    reachUrl.searchParams.set("metric_type", "total_value");
    reachUrl.searchParams.set("since", String(since));
    reachUrl.searchParams.set("until", String(until));
    reachUrl.searchParams.set("access_token", accessToken);

    const reachData = await fetchJsonWithTimeout(reachUrl.toString());
    const totalVal = toPositiveNumberOrNull(reachData?.data?.[0]?.total_value?.value);
    if (totalVal !== null) {
      out.monthlyReach = totalVal;
    }
  } catch (err) {
    console.warn(`[Instagram Insights] Alcance indisponível (seguindo): ${err.message}`);
  }

  // 2) Demografia de seguidores (age, gender, city — requer >= 100 seguidores)
  const breakdowns = [
    ["age", "ageRange", "ageBreakdown", summarizeAge, buildAgeBreakdown],
    ["gender", "genderSplit", "genderBreakdown", summarizeGender, buildGenderBreakdown],
    ["city", "topLocations", "cityBreakdown", summarizeCities, buildCityBreakdown]
  ];

  for (const [breakdown, targetKey, listKey, formatter, listBuilder] of breakdowns) {
    try {
      const demoUrl = new URL(`https://graph.facebook.com/${META_API_VERSION}/${encodeURIComponent(userId)}/insights`);
      demoUrl.searchParams.set("metric", "follower_demographics");
      demoUrl.searchParams.set("period", "lifetime");
      demoUrl.searchParams.set("metric_type", "total_value");
      demoUrl.searchParams.set("breakdown", breakdown);
      demoUrl.searchParams.set("access_token", accessToken);

      const demoData = await fetchJsonWithTimeout(demoUrl.toString());
      const parsed = extractBreakdownResults(demoData);
      const formatted = formatter(parsed);
      const list = listBuilder(parsed);
      if (formatted) out[targetKey] = formatted;
      if (list.length) out[listKey] = list;
    } catch (err) {
      console.warn(`[Instagram Insights] Demografia (${breakdown}) indisponível: ${err.message}`);
    }
  }

  return out;
}

/**
 * Fase 1B — Instagram Graph API (conta Creator/Business via Business Portfolio / System User)
 * Requer Secrets: IG_USER_ID, IG_ACCESS_TOKEN
 */
async function updateInstagram(prevIg, manualIg, prevDemo, manualDemo) {
  const userId = process.env.IG_USER_ID?.trim();
  let accessToken = process.env.IG_ACCESS_TOKEN?.trim();

  if (!userId || !accessToken) {
    console.log("[Instagram] Secrets IG_USER_ID/IG_ACCESS_TOKEN não configurados; mantendo fallback.");
    return {
      instagram: {
        source: prevIg?.source === "api" ? "api" : "manual",
        status: prevIg?.source === "api" ? "cached" : "pending_config",
        lastSuccessAt: prevIg?.lastSuccessAt ?? null,
        followers: pickBestValue(null, prevIg?.followers, manualIg?.followers),
        posts: pickBestValue(null, prevIg?.posts, manualIg?.posts),
        monthlyReach: pickBestValue(null, prevIg?.monthlyReach, manualIg?.monthlyReach),
        avgReelsViews: pickBestValue(null, prevIg?.avgReelsViews, manualIg?.avgReelsViews)
      },
      demographics: {
        source: prevDemo?.source === "api" ? "api" : "manual",
        referenceDate: prevDemo?.referenceDate ?? null,
        ageRange: pickBestText(null, prevDemo?.ageRange, manualDemo?.ageRange),
        genderSplit: pickBestText(null, prevDemo?.genderSplit, manualDemo?.genderSplit),
        topLocations: pickBestText(null, prevDemo?.topLocations, manualDemo?.topLocations),
        ageBreakdown: pickBestArray(null, prevDemo?.ageBreakdown, manualDemo?.ageBreakdown),
        genderBreakdown: pickBestArray(null, prevDemo?.genderBreakdown, manualDemo?.genderBreakdown),
        cityBreakdown: pickBestArray(null, prevDemo?.cityBreakdown, manualDemo?.cityBreakdown)
      }
    };
  }

  accessToken = await tryRefreshInstagramToken(accessToken);

  try {
    const url = new URL(`https://graph.facebook.com/${META_API_VERSION}/${encodeURIComponent(userId)}`);
    url.searchParams.set("fields", "followers_count,media_count,username");
    url.searchParams.set("access_token", accessToken);

    const data = await fetchJsonWithTimeout(url.toString());
    const followers = toPositiveNumberOrNull(data?.followers_count);
    const posts = toPositiveNumberOrNull(data?.media_count);
    const insights = await fetchInstagramInsights(userId, accessToken);
    const nowIso = new Date().toISOString();

    console.log(
      `[Instagram] OK -> seguidores=${followers ?? "n/a"}, posts=${posts ?? "n/a"}, alcance28d=${insights.monthlyReach ?? "n/a"}`
    );

    const hasApiDemo = Boolean(insights.ageRange || insights.genderSplit || insights.topLocations);

    return {
      instagram: {
        source: "api",
        status: "ok",
        lastSuccessAt: nowIso,
        followers: pickBestValue(followers, prevIg?.followers, manualIg?.followers),
        posts: pickBestValue(posts, prevIg?.posts, manualIg?.posts),
        monthlyReach: pickBestValue(insights.monthlyReach, prevIg?.monthlyReach, manualIg?.monthlyReach),
        avgReelsViews: pickBestValue(null, prevIg?.avgReelsViews, manualIg?.avgReelsViews)
      },
      demographics: {
        source: hasApiDemo ? "api" : (prevDemo?.source === "api" ? "api" : "manual"),
        referenceDate: hasApiDemo ? nowIso : (prevDemo?.referenceDate ?? null),
        ageRange: pickBestText(insights.ageRange, prevDemo?.ageRange, manualDemo?.ageRange),
        genderSplit: pickBestText(insights.genderSplit, prevDemo?.genderSplit, manualDemo?.genderSplit),
        topLocations: pickBestText(insights.topLocations, prevDemo?.topLocations, manualDemo?.topLocations),
        ageBreakdown: pickBestArray(insights.ageBreakdown, prevDemo?.ageBreakdown, manualDemo?.ageBreakdown),
        genderBreakdown: pickBestArray(insights.genderBreakdown, prevDemo?.genderBreakdown, manualDemo?.genderBreakdown),
        cityBreakdown: pickBestArray(insights.cityBreakdown, prevDemo?.cityBreakdown, manualDemo?.cityBreakdown)
      }
    };
  } catch (err) {
    console.warn(`[Instagram] Falha na API (preservando último dado válido): ${err.message}`);
    return {
      instagram: {
        source: prevIg?.source === "api" ? "api" : "manual",
        status: "fallback_after_error",
        lastSuccessAt: prevIg?.lastSuccessAt ?? null,
        followers: pickBestValue(null, prevIg?.followers, manualIg?.followers),
        posts: pickBestValue(null, prevIg?.posts, manualIg?.posts),
        monthlyReach: pickBestValue(null, prevIg?.monthlyReach, manualIg?.monthlyReach),
        avgReelsViews: pickBestValue(null, prevIg?.avgReelsViews, manualIg?.avgReelsViews)
      },
      demographics: {
        source: prevDemo?.source === "api" ? "api" : "manual",
        referenceDate: prevDemo?.referenceDate ?? null,
        ageRange: pickBestText(null, prevDemo?.ageRange, manualDemo?.ageRange),
        genderSplit: pickBestText(null, prevDemo?.genderSplit, manualDemo?.genderSplit),
        topLocations: pickBestText(null, prevDemo?.topLocations, manualDemo?.topLocations),
        ageBreakdown: pickBestArray(null, prevDemo?.ageBreakdown, manualDemo?.ageBreakdown),
        genderBreakdown: pickBestArray(null, prevDemo?.genderBreakdown, manualDemo?.genderBreakdown),
        cityBreakdown: pickBestArray(null, prevDemo?.cityBreakdown, manualDemo?.cityBreakdown)
      }
    };
  }
}

/**
 * Fase 2 — TikTok Display API v2 (OAuth2 refresh_token + user.info.stats)
 * Requer Secrets: TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET, TIKTOK_REFRESH_TOKEN
 * Rotação segura: quando a API retorna um novo refresh_token, grava em GITHUB_OUTPUT
 * (refreshed_tiktok_token) para o workflow atualizar o Secret via GH_SECRETS_PAT.
 */
async function updateTikTok(prev, manual) {
  const clientKey = process.env.TIKTOK_CLIENT_KEY?.trim();
  const clientSecret = process.env.TIKTOK_CLIENT_SECRET?.trim();
  const refreshToken = process.env.TIKTOK_REFRESH_TOKEN?.trim();

  if (!clientKey || !clientSecret || !refreshToken) {
    console.log("[TikTok] Secrets TIKTOK_CLIENT_KEY/TIKTOK_CLIENT_SECRET/TIKTOK_REFRESH_TOKEN não configurados; mantendo fallback manual.");
    return {
      source: prev?.source === "api" ? "api" : "manual",
      status: prev?.source === "api" ? "cached" : "manual_only",
      lastSuccessAt: prev?.source === "api"
        ? (prev?.lastSuccessAt ?? null)
        : (manual?.followers !== null && manual?.followers !== undefined ? (manual?.referenceDate ?? prev?.lastSuccessAt ?? null) : null),
      followers: pickBestValue(null, prev?.followers, manual?.followers),
      totalLikes: pickBestValue(null, prev?.totalLikes, manual?.totalLikes),
      videos: pickBestValue(null, prev?.videos, manual?.videos),
      avgViews: pickBestValue(null, prev?.avgViews, manual?.avgViews)
    };
  }

  try {
    // 1) Troca refresh_token por access_token (e captura rotação de refresh_token)
    const tokenBody = new URLSearchParams({
      client_key: clientKey,
      client_secret: clientSecret,
      grant_type: "refresh_token",
      refresh_token: refreshToken
    });

    const tokenData = await fetchJsonWithTimeout("https://open.tiktokapis.com/v2/oauth/token/", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Cache-Control": "no-cache"
      },
      body: tokenBody.toString()
    });

    if (tokenData?.error || !tokenData?.access_token) {
      throw new Error(
        `OAuth token falhou: ${tokenData?.error_description || tokenData?.error || "access_token ausente"}`
      );
    }

    const accessToken = String(tokenData.access_token).trim();
    console.log(`::add-mask::${accessToken}`);

    if (tokenData?.refresh_token && String(tokenData.refresh_token).trim() !== refreshToken) {
      const nextRefresh = String(tokenData.refresh_token).trim();
      console.log(`::add-mask::${nextRefresh}`);
      writeGithubOutput("refreshed_tiktok_token", nextRefresh);
      console.log("[TikTok] Novo refresh_token emitido pela API; enviado para atualização do Secret.");
    }

    // 2) Consulta estatísticas públicas do perfil (escopos: user.info.basic + user.info.stats)
    const infoUrl = new URL("https://open.tiktokapis.com/v2/user/info/");
    infoUrl.searchParams.set("fields", "open_id,follower_count,likes_count,video_count");

    const userData = await fetchJsonWithTimeout(infoUrl.toString(), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });

    if (userData?.error?.code && userData.error.code !== "ok") {
      throw new Error(`user.info falhou (${userData.error.code}): ${userData.error.message || "erro desconhecido"}`);
    }

    const user = userData?.data?.user;
    if (!user) {
      throw new Error("Objeto data.user ausente na resposta da TikTok Display API v2.");
    }

    const followers = toPositiveNumberOrNull(user.follower_count);
    const totalLikes = toPositiveNumberOrNull(user.likes_count);
    const videos = toPositiveNumberOrNull(user.video_count);

    console.log(
      `[TikTok] OK -> seguidores=${followers ?? "n/a"}, curtidas=${totalLikes ?? "n/a"}, vídeos=${videos ?? "n/a"}`
    );

    return {
      source: "api",
      status: "ok",
      lastSuccessAt: new Date().toISOString(),
      followers: pickBestValue(followers, prev?.followers, manual?.followers),
      totalLikes: pickBestValue(totalLikes, prev?.totalLikes, manual?.totalLikes),
      videos: pickBestValue(videos, prev?.videos, manual?.videos),
      avgViews: pickBestValue(null, prev?.avgViews, manual?.avgViews)
    };
  } catch (err) {
    console.warn(`[TikTok] Falha na API (preservando último dado válido): ${err.message}`);
    return {
      source: prev?.source === "api" ? "api" : "manual",
      status: "fallback_after_error",
      lastSuccessAt: prev?.lastSuccessAt ?? null,
      followers: pickBestValue(null, prev?.followers, manual?.followers),
      totalLikes: pickBestValue(null, prev?.totalLikes, manual?.totalLikes),
      videos: pickBestValue(null, prev?.videos, manual?.videos),
      avgViews: pickBestValue(null, prev?.avgViews, manual?.avgViews)
    };
  }
}

/**
 * Busca em 1 única chamada (1 unidade de cota) as datas reais de publicação das 19 mesas de RPG + vídeo destaque.
 */
async function updateRpgVideoMeta(prevDates, prevTitles) {
  const apiKey = process.env.YT_API_KEY?.trim();
  const baseDates = prevDates && typeof prevDates === "object" ? { ...prevDates } : {};
  const baseTitles = prevTitles && typeof prevTitles === "object" ? { ...prevTitles } : {};

  if (!apiKey) {
    return { rpgVideoDates: baseDates, ytVideoTitles: baseTitles };
  }

  try {
    const url = new URL("https://youtube.googleapis.com/youtube/v3/videos");
    url.searchParams.set("part", "snippet");
    url.searchParams.set("id", TRACKED_YT_VIDEO_IDS.join(","));
    url.searchParams.set("key", apiKey);

    const payload = await fetchJsonWithTimeout(url.toString());
    const items = Array.isArray(payload?.items) ? payload.items : [];
    for (const item of items) {
      if (item?.id && item?.snippet?.publishedAt) {
        baseDates[item.id] = item.snippet.publishedAt;
      }
      if (item?.id && item?.snippet?.title) {
        baseTitles[item.id] = item.snippet.title;
      }
    }
    console.log(`[YouTube] Datas/títulos atualizados para ${items.length} vídeos do portfólio.`);
  } catch (err) {
    console.warn(`[YouTube] Não foi possível atualizar datas das mesas (preservando cache): ${err.message}`);
  }

  return { rpgVideoDates: baseDates, ytVideoTitles: baseTitles };
}

function cleanVideoCaption(raw, fallback) {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  const firstLine = raw.split(/\r?\n/).map((l) => l.trim()).find(Boolean) || "";
  const noTags = firstLine.replace(/#\S+/g, "").replace(/\s+/g, " ").trim();
  const base = noTags || firstLine;
  return base.length > 72 ? `${base.slice(0, 69).trim()}...` : base;
}

async function fetchInstagramPublicOgMeta(code) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(`https://www.instagram.com/p/${encodeURIComponent(code)}/`, {
      signal: controller.signal,
      headers: {
        "User-Agent": "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)"
      }
    });
    if (!res.ok) return null;
    const html = await res.text();
    const rawImg =
      html.match(/property="og:image"\s+content="([^"]+)"/i)?.[1] ||
      html.match(/content="([^"]+)"\s+property="og:image"/i)?.[1] ||
      "";
    const decodedImg = rawImg.replace(/&amp;/g, "&");
    return sanitizeThumbUrl(decodedImg);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Busca capas e títulos reais dos 3 destaques do Instagram (via IG_ACCESS_TOKEN + fallback/upgrade de capa personalizada via OpenGraph) e do destaque do TikTok (via oEmbed público).
 */
async function updateFeaturedVideosMeta(prevMeta) {
  const result = prevMeta && typeof prevMeta === "object" ? { ...prevMeta } : {};
  const graphFound = new Set();

  // 1) Instagram: percorre mídia da conta até encontrar os shortcodes em destaque (máx. 5 páginas)
  const igUserId = process.env.IG_USER_ID?.trim();
  const igToken = process.env.IG_ACCESS_TOKEN?.trim();
  if (igUserId && igToken) {
    try {
      const wanted = new Set(FEATURED_IG_SHORTCODES);
      let nextUrl = `https://graph.facebook.com/${META_API_VERSION}/${encodeURIComponent(igUserId)}/media?fields=id,permalink,caption,media_type,media_url,thumbnail_url&limit=100&access_token=${encodeURIComponent(igToken)}`;
      let pages = 0;

      while (nextUrl && wanted.size > 0 && pages < 6) {
        pages += 1;
        const payload = await fetchJsonWithTimeout(nextUrl);
        const items = Array.isArray(payload?.data) ? payload.data : [];
        for (const item of items) {
          const permalink = String(item?.permalink || "");
          for (const code of [...wanted]) {
            if (permalink.includes(`/${code}/`)) {
              const thumbUrl = sanitizeThumbUrl(item.thumbnail_url || item.media_url);
              const prevThumb = sanitizeThumbUrl(result[code]?.thumbUrl);
              const title = cleanVideoCaption(item.caption, "Destaque no Instagram");
              result[code] = {
                title,
                thumbUrl: thumbUrl || prevThumb || null
              };
              graphFound.add(code);
              wanted.delete(code);
            }
          }
        }
        nextUrl = payload?.paging?.next || null;
      }
      console.log(`[Instagram] Capas/títulos encontrados via Graph API para ${graphFound.size}/${FEATURED_IG_SHORTCODES.length} destaques.`);
    } catch (err) {
      console.warn(`[Instagram] Não foi possível buscar capas via Graph API (usando fallback OpenGraph/cache): ${err.message}`);
    }
  }

  // 1B) Upgrade de capa personalizada (quando Graph API devolve frame bruto t51.71878-15 em Reel com capa editada ou token está em fallback)
  for (const code of FEATURED_IG_SHORTCODES) {
    const currentThumb = sanitizeThumbUrl(result[code]?.thumbUrl);
    const isRawVideoFrame = !currentThumb || currentThumb.includes("/t51.71878-15/");
    if (!graphFound.has(code) || isRawVideoFrame) {
      const ogThumb = await fetchInstagramPublicOgMeta(code);
      if (ogThumb && (isRawVideoFrame ? ogThumb.includes("/t51.82787-15/") || !currentThumb : true)) {
        result[code] = {
          title: result[code]?.title || "Destaque no Instagram",
          thumbUrl: ogThumb
        };
        console.log(`[Instagram] Capa personalizada atualizada via OpenGraph para ${code}.`);
      }
    }
  }

  // 2) TikTok: oEmbed oficial público (sem chave)
  try {
    const oembedUrl = `https://www.tiktok.com/oembed?url=${encodeURIComponent(FEATURED_TIKTOK_URL)}`;
    const data = await fetchJsonWithTimeout(oembedUrl);
    if (data?.thumbnail_url || data?.title) {
      const safeThumb = sanitizeThumbUrl(data.thumbnail_url);
      const prevThumb = sanitizeThumbUrl(result["tiktok_featured"]?.thumbUrl);
      result["tiktok_featured"] = {
        title: cleanVideoCaption(data.title, "Destaque no TikTok"),
        thumbUrl: safeThumb || prevThumb || null
      };
      console.log("[TikTok] Capa/título do vídeo em destaque atualizados via oEmbed.");
    }
  } catch (err) {
    console.warn(`[TikTok] oEmbed indisponível (preservando cache): ${err.message}`);
  }

  return result;
}

async function main() {
  const manual = readJsonSafe(MANUAL_PATH, {});
  const previous = readJsonSafe(METRICS_PATH, {});

  const [youtube, igResult, tiktok, ytMeta, featuredVideosMeta] = await Promise.all([
    updateYouTube(previous?.platforms?.youtube, manual?.platforms?.youtube),
    updateInstagram(
      previous?.platforms?.instagram,
      manual?.platforms?.instagram,
      previous?.demographics,
      manual?.demographics
    ),
    updateTikTok(previous?.platforms?.tiktok, manual?.platforms?.tiktok),
    updateRpgVideoMeta(previous?.rpgVideoDates, previous?.ytVideoTitles),
    updateFeaturedVideosMeta(previous?.featuredVideosMeta)
  ]);

  const { instagram, demographics } = igResult;
  const anyApiSucceeded = youtube.status === "ok" || instagram.status === "ok" || tiktok.status === "ok";
  const nowIso = new Date().toISOString();

  const nextMetrics = {
    schemaVersion: 1,
    updatedAt: anyApiSucceeded ? nowIso : (previous?.updatedAt ?? manual?.manualReferenceDate ?? null),
    profile: {
      miniBio: manual?.profile?.miniBio ?? null,
      baseCity: manual?.profile?.baseCity ?? null,
      pricingMode: manual?.profile?.pricingMode ?? "Sob consulta"
    },
    platforms: {
      youtube,
      instagram,
      tiktok
    },
    demographics: {
      ...demographics,
      referenceDate: demographics.referenceDate ?? manual?.manualReferenceDate ?? null
    },
    rpgVideoDates: ytMeta.rpgVideoDates,
    ytVideoTitles: ytMeta.ytVideoTitles,
    featuredVideosMeta,
    formats: Array.isArray(manual?.formats) ? manual.formats : []
  };

  fs.mkdirSync(path.dirname(METRICS_PATH), { recursive: true });
  fs.writeFileSync(METRICS_PATH, `${JSON.stringify(nextMetrics, null, 2)}\n`, "utf8");
  console.log(`[OK] Snapshot salvo em ${path.relative(ROOT_DIR, METRICS_PATH)}`);
}

main().catch((err) => {
  console.error("[ERRO FATAL] update_metrics.mjs:", err);
  process.exit(1);
});
