import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import '../backend/src/config/env.js';
import { portfolioRepository } from '../backend/src/database/portfolioRepository.js';
import { runSynchronization } from '../backend/src/services/syncOrchestrator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'public', 'data', 'portfolio-sync.json');

async function readPreviousSnapshot() {
  try {
    if (!existsSync(OUTPUT_PATH)) return null;
    return JSON.parse(await readFile(OUTPUT_PATH, 'utf8'));
  } catch {
    return null;
  }
}

async function main() {
  const graceful = process.argv.includes('--graceful');
  const previous = await readPreviousSnapshot();

  const { results } = await runSynchronization({ target: 'all' });
  const [ghData, lcData, liData] = await Promise.all([
    portfolioRepository.getGitHubData(),
    portfolioRepository.getLeetCodeData(),
    portfolioRepository.getLinkedInData()
  ]);

  const anyLiveSuccess = Boolean(results.github?.ok || results.leetcode?.ok);

  const nextGithub =
    graceful && !results.github?.ok && previous?.github?.status === 'ok'
      ? previous.github
      : {
          status: ghData.sync?.status || 'ok',
          stale: Boolean(ghData.sync?.stale),
          error: ghData.sync?.error_message || null,
          source: ghData.sync?.source || 'github-rest-public',
          lastUpdated: ghData.sync?.last_successful_sync_at || null,
          lastAttemptAt: ghData.sync?.last_attempt_at || null,
          profile: ghData.profile || null,
          repos: ghData.repositories || []
        };

  const nextLeetcode =
    graceful && !results.leetcode?.ok && previous?.leetcode?.status === 'ok'
      ? previous.leetcode
      : {
          status: lcData.sync?.status || 'ok',
          stale: Boolean(lcData.sync?.stale),
          error: lcData.sync?.error_message || null,
          lastUpdated: lcData.sync?.last_successful_sync_at || null,
          lastAttemptAt: lcData.sync?.last_attempt_at || null,
          ...(lcData.statistics || {})
        };

  const nextLinkedin = {
    status: liData.sync?.status || 'fallback',
    apiConnected: Boolean(liData.sync?.api_connected),
    mode: liData.sync?.source || 'structured-json-fallback',
    stale: Boolean(liData.sync?.stale),
    error: liData.sync?.error_message || null,
    notice: liData.sync?.metadata?.notice || null,
    lastUpdated: liData.sync?.last_successful_sync_at || null,
    lastAttemptAt: liData.sync?.last_attempt_at || null,
    profileUrl: liData.sync?.metadata?.profileUrl || null,
    updates: liData.updates || []
  };

  const nowIso = new Date().toISOString();
  const output = {
    schemaVersion: 2,
    lastSyncedAt: anyLiveSuccess ? nowIso : previous?.lastSyncedAt || nowIso,
    lastAttemptAt: nowIso,
    syncIntervalMinutes: 360,
    github: nextGithub,
    leetcode: nextLeetcode,
    linkedin: nextLinkedin
  };

  await mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf8');

  console.log(
    `[portfolio-sync] Synced at ${output.lastSyncedAt} | GitHub: ${nextGithub.status} (${nextGithub.repos?.length ?? 0} repos) | LeetCode: ${nextLeetcode.status} (${nextLeetcode.totalSolved ?? 'N/A'} solved) | LinkedIn: ${nextLinkedin.mode}`
  );

  if (!graceful && !results.github?.ok && !results.leetcode?.ok) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[portfolio-sync] Unexpected error:', err);
  if (!process.argv.includes('--graceful')) {
    process.exitCode = 1;
  }
});
