import { env } from '../config/env.js';
import { portfolioRepository } from '../database/portfolioRepository.js';
import { fetchGitHubIntegration } from './githubService.js';
import { fetchLeetCodeIntegration } from './leetcodeService.js';
import { fetchLinkedInIntegration, loadStructuredLinkedInUpdates } from './linkedinService.js';

const inFlightByKey = new Map();

async function syncGitHubSlice(repository = portfolioRepository) {
  const nowIso = new Date().toISOString();
  try {
    const result = await fetchGitHubIntegration();
    await repository.saveGitHubData({
      username: result.profile.username,
      profile: result.profile,
      repos: result.repos,
      statusRecord: {
        status: 'ok',
        stale: false,
        source: result.source,
        api_connected: true,
        error_message: null,
        last_successful_sync_at: nowIso,
        last_attempt_at: nowIso
      }
    });
    return { ok: true, count: result.repos.length };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'GitHub synchronization failed.';
    await repository.recordSyncFailure('github', msg);
    return { ok: false, error: msg };
  }
}

async function syncLeetCodeSlice(repository = portfolioRepository) {
  const nowIso = new Date().toISOString();
  try {
    const stats = await fetchLeetCodeIntegration();
    await repository.saveLeetCodeData({
      statistics: stats,
      statusRecord: {
        status: 'ok',
        stale: false,
        source: stats.source,
        api_connected: true,
        error_message: null,
        last_successful_sync_at: nowIso,
        last_attempt_at: nowIso
      }
    });
    return { ok: true, totalSolved: stats.totalSolved };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'LeetCode synchronization failed.';
    await repository.recordSyncFailure('leetcode', msg);
    return { ok: false, error: msg };
  }
}

async function syncLinkedInSlice(repository = portfolioRepository) {
  const nowIso = new Date().toISOString();
  try {
    const result = await fetchLinkedInIntegration();
    await repository.saveLinkedInData({
      updates: result.updates,
      metadata: {
        profileUrl: result.profileUrl,
        notice: result.notice
      },
      statusRecord: {
        status: result.apiConnected ? 'ok' : 'fallback',
        stale: false,
        source: result.mode,
        api_connected: result.apiConnected,
        error_message: null,
        last_successful_sync_at: nowIso,
        last_attempt_at: nowIso
      }
    });
    return { ok: true, mode: result.mode, count: result.updates.length };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'LinkedIn synchronization failed.';
    await repository.recordSyncFailure('linkedin', msg);

    // Ensure structured JSON fallback still loads if API token fails cleanly
    try {
      const fallback = await loadStructuredLinkedInUpdates();
      if (fallback.updates.length > 0) {
        const existing = await repository.getLinkedInData();
        if (existing.updates.length === 0) {
          await repository.saveLinkedInData({
            updates: fallback.updates,
            metadata: { profileUrl: fallback.profileUrl, notice: msg },
            statusRecord: {
              status: 'fallback',
              stale: true,
              source: 'structured-json-fallback',
              api_connected: false,
              error_message: msg,
              last_successful_sync_at: nowIso,
              last_attempt_at: nowIso
            }
          });
        }
      }
    } catch {
      // Ignore secondary fallback read error
    }
    return { ok: false, error: msg };
  }
}

/**
 * Centralized synchronization coordinator with in-flight request deduplication.
 * Persists successful data to Supabase (or local fallback DB) and preserves
 * previously stored valid rows + timestamps when any external API fails.
 */
export async function runSynchronization({
  target = 'all',
  repository = portfolioRepository
} = {}) {
  const key = `${target}`;
  if (repository === portfolioRepository && inFlightByKey.has(key)) {
    return inFlightByKey.get(key);
  }

  const execute = async () => {
    const tasks = {};
    if (target === 'all' || target === 'github') {
      tasks.github = syncGitHubSlice(repository);
    }
    if (target === 'all' || target === 'leetcode') {
      tasks.leetcode = syncLeetCodeSlice(repository);
    }
    if (target === 'all' || target === 'linkedin') {
      tasks.linkedin = syncLinkedInSlice(repository);
    }

    const keys = Object.keys(tasks);
    const values = await Promise.all(Object.values(tasks));
    const results = Object.fromEntries(keys.map((k, idx) => [k, values[idx]]));
    const status = await repository.getSyncStatus();

    return {
      target,
      results,
      status
    };
  };

  if (repository === portfolioRepository) {
    const promise = execute().finally(() => inFlightByKey.delete(key));
    inFlightByKey.set(key, promise);
    return promise;
  }

  return execute();
}

/**
 * Ensures cached DB data is hydrated and triggers a background/inline refresh
 * only when the stored provider snapshot is missing or older than BACKEND_CACHE_TTL_MS.
 */
export async function ensureFreshProviderData(provider, repository = portfolioRepository) {
  const statusSummary = await repository.getSyncStatus();
  const providerRow = statusSummary.providers?.[provider];
  const lastAttempt = providerRow?.last_attempt_at
    ? new Date(providerRow.last_attempt_at).getTime()
    : 0;
  const age = lastAttempt ? Date.now() - lastAttempt : Number.POSITIVE_INFINITY;

  // Never hammer external APIs within TTL; retry earlier only if previous state had an error & cache expired or never synced
  if (!providerRow || Number.isNaN(age) || age >= env.cacheTtlMs) {
    await runSynchronization({ target: provider, repository });
  }
}

