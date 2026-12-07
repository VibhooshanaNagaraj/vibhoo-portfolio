import { siteConfig } from '../data/siteConfig';

const CACHE_KEY = 'vibhooshana_portfolio_sync_v4';
export const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const REQUEST_TIMEOUT_MS = 9500;
const DEFAULT_DEPLOYED_BACKEND = 'https://vibhoo-portfolio-backend.vercel.app';

function getApiBase() {
  const configured = (import.meta.env.VITE_API_BASE_URL || '').trim();
  if (configured) {
    return configured.replace(/\/$/, '');
  }
  if (
    typeof window !== 'undefined' &&
    !/^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname)
  ) {
    return DEFAULT_DEPLOYED_BACKEND;
  }
  return '';
}

const API_BASE = getApiBase();

let inFlightSync = null;

export function formatDateShort(value) {
  if (!value) return 'Unavailable';
  const d = new Date(typeof value === 'number' ? value * 1000 : value);
  if (Number.isNaN(d.getTime())) return 'Unavailable';
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function formatDateTime(value) {
  if (!value) return 'Not yet synced';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return 'Not yet synced';
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

async function fetchJsonWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const ct = res.headers.get('content-type') || '';
    if (!res.ok) {
      throw new Error(`Endpoint returned HTTP ${res.status}`);
    }
    if (!ct.includes('application/json')) {
      throw new Error('Non-JSON response received');
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export function readCachedSync() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function writeCachedSync(snapshot) {
  if (typeof window === 'undefined' || !snapshot) return;
  try {
    window.localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        ...snapshot,
        clientCachedAt: Date.now()
      })
    );
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export async function fetchStaticSnapshot() {
  try {
    return await fetchJsonWithTimeout('/data/portfolio-sync.json', {
      cache: 'no-store'
    });
  } catch {
    return null;
  }
}

function normalizeGitHubResponse(res, fallback) {
  if (!res || res.provider !== 'github') return fallback || null;
  return {
    status: res.status || 'ok',
    stale: Boolean(res.stale),
    error: res.error || null,
    source: res.source || 'backend-api',
    lastUpdated: res.lastUpdated || fallback?.lastUpdated || null,
    lastAttemptAt: res.lastAttemptAt || new Date().toISOString(),
    profile: res.profile || fallback?.profile || null,
    repos: Array.isArray(res.repositories)
      ? res.repositories
      : fallback?.repos || []
  };
}

function normalizeLeetCodeResponse(res, fallback) {
  if (!res || res.provider !== 'leetcode') return fallback || null;
  const stats = res.statistics;
  if (!stats) {
    if (fallback && typeof fallback.totalSolved === 'number') {
      return {
        ...fallback,
        status: 'cached-fallback',
        stale: true,
        error: res.error || fallback.error || 'Statistics temporarily unavailable.',
        lastAttemptAt: res.lastAttemptAt || new Date().toISOString()
      };
    }
    return {
      status: res.status || 'error',
      stale: false,
      error: res.error || 'LeetCode statistics are temporarily unavailable.',
      source: res.source || 'unavailable',
      lastUpdated: res.lastUpdated || null,
      lastAttemptAt: res.lastAttemptAt || new Date().toISOString(),
      username: siteConfig.socials.leetcodeUsername,
      profileUrl: siteConfig.socials.leetcode,
      totalSolved: null
    };
  }

  return {
    status: res.status || 'ok',
    stale: Boolean(res.stale),
    error: res.error || null,
    source: res.source || stats.source || 'backend-api',
    lastUpdated: res.lastUpdated || stats.lastSuccessfulSyncAt || fallback?.lastUpdated || null,
    lastAttemptAt: res.lastAttemptAt || new Date().toISOString(),
    ...stats
  };
}

function normalizeLinkedInResponse(res, fallback) {
  if (!res || res.provider !== 'linkedin') return fallback || null;
  return {
    status: res.status || 'fallback',
    apiConnected: Boolean(res.apiConnected),
    mode: res.mode || 'structured-json-fallback',
    stale: Boolean(res.stale),
    error: res.error || null,
    notice: res.notice || null,
    lastUpdated: res.lastUpdated || fallback?.lastUpdated || null,
    lastAttemptAt: res.lastAttemptAt || new Date().toISOString(),
    profileUrl: res.profileUrl || siteConfig.socials.linkedin,
    updates: Array.isArray(res.updates) ? res.updates : fallback?.updates || []
  };
}

async function fetchFromBackendApi({ target = 'all', baseline = {} }) {
  const fetchOpts = { cache: 'no-store' };
  const statusReq = fetchJsonWithTimeout(`${API_BASE}/api/sync/status`, fetchOpts);
  const ghReq =
    target === 'all' || target === 'github'
      ? fetchJsonWithTimeout(`${API_BASE}/api/github/repositories`, fetchOpts)
      : Promise.resolve(null);
  const lcReq =
    target === 'all' || target === 'leetcode'
      ? fetchJsonWithTimeout(`${API_BASE}/api/leetcode/statistics`, fetchOpts)
      : Promise.resolve(null);
  const liReq =
    target === 'all' || target === 'linkedin'
      ? fetchJsonWithTimeout(`${API_BASE}/api/linkedin/updates`, fetchOpts)
      : Promise.resolve(null);

  const [statusRes, ghRes, lcRes, liRes] = await Promise.all([
    statusReq,
    ghReq,
    lcReq,
    liReq
  ]);

  const github = ghRes ? normalizeGitHubResponse(ghRes, baseline.github) : baseline.github || null;
  const leetcode = lcRes
    ? normalizeLeetCodeResponse(lcRes, baseline.leetcode)
    : baseline.leetcode || null;
  const linkedin = liRes
    ? normalizeLinkedInResponse(liRes, baseline.linkedin)
    : baseline.linkedin || null;

  const timestamps = [
    statusRes?.lastSuccessfulSyncAt,
    github?.lastUpdated,
    leetcode?.lastUpdated,
    linkedin?.lastUpdated
  ]
    .filter(Boolean)
    .map((v) => new Date(v).getTime())
    .filter((t) => !Number.isNaN(t));

  return {
    schemaVersion: 2,
    backendConnected: true,
    databaseMode: statusRes?.database?.mode || 'backend',
    lastSyncedAt:
      timestamps.length > 0
        ? new Date(Math.max(...timestamps)).toISOString()
        : baseline.lastSyncedAt || null,
    lastAttemptAt: new Date().toISOString(),
    syncIntervalMinutes: statusRes?.cacheTtlMinutes || 15,
    github,
    leetcode,
    linkedin
  };
}

function pickNewerBaseline(cached, staticSnap) {
  if (!staticSnap) return cached;
  if (!cached) return staticSnap;
  const cachedTs = new Date(cached.lastSyncedAt || 0).getTime() || 0;
  const staticTs = new Date(staticSnap.lastSyncedAt || 0).getTime() || 0;
  const base = staticTs > cachedTs ? staticSnap : cached;
  if (staticSnap.linkedin?.updates?.length && !base.linkedin?.apiConnected) {
    return { ...base, linkedin: staticSnap.linkedin };
  }
  return base;
}

/**
 * Connects frontend sections to Express backend REST endpoints:
 * - GET /api/github/repositories
 * - GET /api/leetcode/statistics
 * - GET /api/linkedin/updates
 * - GET /api/sync/status
 * Preserves localStorage & build snapshot fallback if backend is temporarily unreachable.
 */
export async function syncPortfolioData({ force = false, target = 'all' } = {}) {
  if (!force && target === 'all' && inFlightSync) {
    return inFlightSync;
  }

  const run = async () => {
    const cached = readCachedSync();
    const staticSnap = await fetchStaticSnapshot();
    const baseline = pickNewerBaseline(cached, staticSnap);

    const cacheAge =
      cached && typeof cached.clientCachedAt === 'number'
        ? Date.now() - cached.clientCachedAt
        : Number.POSITIVE_INFINITY;
    const hasStale = Boolean(baseline?.github?.stale || baseline?.leetcode?.stale);

    if (!force && !hasStale && baseline === cached && cacheAge < CACHE_TTL_MS && baseline?.backendConnected) {
      return baseline;
    }

    try {
      const payload = await fetchFromBackendApi({ target, baseline: baseline || {} });
      writeCachedSync(payload);
      return payload;
    } catch (err) {
      // Retain last successful database/snapshot data gracefully if backend API is temporarily down
      if (baseline && (baseline.github?.profile || baseline.leetcode?.totalSolved)) {
        const retained = {
          ...baseline,
          backendConnected: false,
          lastAttemptAt: new Date().toISOString(),
          error: err instanceof Error ? err.message : 'Backend API temporarily unreachable.'
        };
        return retained;
      }
      throw err;
    }
  };

  if (target === 'all' && !force) {
    inFlightSync = run().finally(() => {
      inFlightSync = null;
    });
    return inFlightSync;
  }

  return run();
}
