import assert from 'node:assert/strict';
import '../src/config/env.js';
import { env, hasSupabaseConfig } from '../src/config/env.js';
import { getSupabaseClient } from '../src/config/supabase.js';
import { portfolioRepository } from '../src/database/portfolioRepository.js';
import { runSynchronization } from '../src/services/syncOrchestrator.js';

async function main() {
  if (!hasSupabaseConfig(env)) {
    console.log(
      '[verify-supabase] SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are not configured yet in .env.'
    );
    console.log(
      '[verify-supabase] Create your Supabase project ("vibhoo-portfolio"), run backend/supabase/schema.sql, set SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY in root .env, then re-run this script.'
    );
    process.exit(1);
  }

  const client = getSupabaseClient();
  assert.ok(client, 'Expected initialized Supabase client.');

  // 1. Verify all 4 required tables exist and respond to service_role queries
  for (const table of [
    'github_repositories',
    'leetcode_statistics',
    'linkedin_updates',
    'sync_status'
  ]) {
    const { error } = await client.from(table).select('*', { count: 'exact', head: true });
    assert.equal(error, null, `Table check failed for ${table}: ${error?.message}`);
  }

  // 2. Run a full synchronization write + read-back verification against live Supabase
  const syncResult = await runSynchronization({ target: 'all' });
  assert.equal(syncResult.status.database.mode, 'supabase-postgres');

  const [gh, lc, li, status] = await Promise.all([
    portfolioRepository.getGitHubData(),
    portfolioRepository.getLeetCodeData(),
    portfolioRepository.getLinkedInData(),
    portfolioRepository.getSyncStatus()
  ]);

  assert.ok(gh.repositories.length > 0, 'Expected GitHub repositories in Supabase');
  assert.equal(typeof lc.statistics?.totalSolved, 'number', 'Expected LeetCode stats in Supabase');
  assert.ok(li.updates.length > 0, 'Expected LinkedIn updates in Supabase');
  assert.ok(status.lastSuccessfulSyncAt, 'Expected lastSuccessfulSyncAt in sync_status');

  console.log('[verify-supabase] LIVE SUPABASE VERIFICATION PASSED:', {
    tablesVerified: 4,
    githubRepos: gh.repositories.length,
    leetcodeSolved: lc.statistics.totalSolved,
    linkedinUpdates: li.updates.length,
    lastSuccessfulSyncAt: status.lastSuccessfulSyncAt
  });
}

main().catch((err) => {
  console.error('[verify-supabase] Failed:', err.message);
  process.exit(1);
});

