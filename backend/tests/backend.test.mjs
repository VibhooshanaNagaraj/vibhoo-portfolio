import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { rm } from 'node:fs/promises';
import http from 'node:http';
import { env, hasSupabaseConfig, PROJECT_ROOT } from '../src/config/env.js';
import { createApp } from '../src/app.js';
import { PortfolioRepository } from '../src/database/portfolioRepository.js';
import { fetchGitHubIntegration } from '../src/services/githubService.js';
import { fetchLeetCodeIntegration } from '../src/services/leetcodeService.js';
import { fetchLinkedInIntegration } from '../src/services/linkedinService.js';

function createMockSupabase() {
  const tables = {
    github_repositories: new Map(),
    leetcode_statistics: new Map(),
    linkedin_updates: new Map(),
    sync_status: new Map()
  };

  return {
    tables,
    from(tableName) {
      return {
        async upsert(rows, { onConflict }) {
          const list = Array.isArray(rows) ? rows : [rows];
          for (const row of list) {
            tables[tableName].set(row[onConflict], row);
          }
          return { data: list, error: null };
        },
        select() {
          const store = tables[tableName];
          const chain = {
            order(col, { ascending = true } = {}) {
              this._order = { col, ascending };
              return this;
            },
            limit(n) {
              this._limit = n;
              return this;
            },
            eq(col, val) {
              this._eq = { col, val };
              return this;
            },
            async maybeSingle() {
              let items = Array.from(store.values());
              if (this._eq) {
                items = items.filter((r) => r[this._eq.col] === this._eq.val);
              }
              return { data: items[0] || null, error: null };
            },
            then(resolve, reject) {
              let items = Array.from(store.values());
              if (this._eq) {
                items = items.filter((r) => r[this._eq.col] === this._eq.val);
              }
              if (this._order) {
                const { col, ascending } = this._order;
                items.sort((a, b) => {
                  const ta = new Date(a[col] || 0).getTime() || 0;
                  const tb = new Date(b[col] || 0).getTime() || 0;
                  return ascending ? ta - tb : tb - ta;
                });
              }
              if (typeof this._limit === 'number') {
                items = items.slice(0, this._limit);
              }
              return Promise.resolve({ data: items, error: null }).then(resolve, reject);
            }
          };
          return chain;
        }
      };
    }
  };
}

async function runTests() {
  // 1. Verify live GitHub REST API
  const gh = await fetchGitHubIntegration();
  assert.ok(gh.repos.length > 0, 'Expected non-empty GitHub repos');
  assert.ok(gh.repos[0].createdAt && gh.repos[0].updatedAt, 'Expected repo timestamps');

  // 2. Verify live LeetCode data retrieval
  const lc = await fetchLeetCodeIntegration();
  assert.equal(typeof lc.totalSolved, 'number', 'Expected numeric totalSolved');
  assert.equal(typeof lc.easySolved, 'number');
  assert.equal(typeof lc.mediumSolved, 'number');
  assert.equal(typeof lc.hardSolved, 'number');
  assert.equal(typeof lc.acceptanceRate, 'number', 'Expected acceptanceRate when submissions exist');

  // 3. Verify LinkedIn check & fallback
  const li = await fetchLinkedInIntegration({ accessToken: '', personUrn: '' });
  assert.equal(li.apiConnected, false);
  assert.equal(li.mode, 'structured-json-fallback');
  assert.ok(li.updates.length > 0);

  // 4. Verify Supabase upsert deduplication & failure retention via mock Supabase client
  const mockSb = createMockSupabase();
  const sbRepo = new PortfolioRepository(mockSb);
  const t0 = '2026-12-07T10:00:00.000Z';

  await sbRepo.saveGitHubData({
    username: gh.profile.username,
    profile: gh.profile,
    repos: gh.repos,
    statusRecord: {
      status: 'ok',
      stale: false,
      source: gh.source,
      api_connected: true,
      error_message: null,
      last_successful_sync_at: t0,
      last_attempt_at: t0
    }
  });
  // Upsert exact same repos a second time -> count must remain unchanged (no duplicates)
  await sbRepo.saveGitHubData({
    username: gh.profile.username,
    profile: gh.profile,
    repos: gh.repos,
    statusRecord: {
      status: 'ok',
      stale: false,
      source: gh.source,
      api_connected: true,
      error_message: null,
      last_successful_sync_at: t0,
      last_attempt_at: t0
    }
  });
  assert.equal(mockSb.tables.github_repositories.size, gh.repos.length);

  await sbRepo.saveLeetCodeData({
    statistics: lc,
    statusRecord: {
      status: 'ok',
      stale: false,
      source: lc.source,
      api_connected: true,
      error_message: null,
      last_successful_sync_at: t0,
      last_attempt_at: t0
    }
  });
  await sbRepo.saveLeetCodeData({
    statistics: lc,
    statusRecord: {
      status: 'ok',
      stale: false,
      source: lc.source,
      api_connected: true,
      error_message: null,
      last_successful_sync_at: t0,
      last_attempt_at: t0
    }
  });
  assert.equal(mockSb.tables.leetcode_statistics.size, 1);

  await sbRepo.saveLinkedInData({
    updates: li.updates,
    metadata: { profileUrl: li.profileUrl },
    statusRecord: {
      status: 'fallback',
      stale: false,
      source: li.mode,
      api_connected: false,
      error_message: null,
      last_successful_sync_at: t0,
      last_attempt_at: t0
    }
  });
  assert.equal(mockSb.tables.linkedin_updates.size, li.updates.length);

  // Record simulated upstream failure -> must retain data & original last_successful_sync_at
  await sbRepo.recordSyncFailure('leetcode', 'Simulated 503 outage');
  const lcAfterFailure = await sbRepo.getLeetCodeData();
  assert.equal(lcAfterFailure.sync.status, 'cached-fallback');
  assert.equal(lcAfterFailure.sync.stale, true);
  assert.equal(lcAfterFailure.sync.last_successful_sync_at, t0);
  assert.equal(lcAfterFailure.statistics.totalSolved, lc.totalSolved);

  // 5. Verify local file fallback repository persistence
  const tmpDbFile = path.join(os.tmpdir(), `vibhoo-test-db-${Date.now()}.json`);
  const localRepo = new PortfolioRepository(null, tmpDbFile);
  await localRepo.saveLeetCodeData({
    statistics: lc,
    statusRecord: {
      status: 'ok',
      stale: false,
      source: lc.source,
      api_connected: true,
      error_message: null,
      last_successful_sync_at: t0,
      last_attempt_at: t0
    }
  });
  const readLocal = await localRepo.getLeetCodeData();
  assert.equal(readLocal.statistics.totalSolved, lc.totalSolved);
  await rm(tmpDbFile, { force: true });

  // 6. Verify live Express REST endpoints + Protected POST /api/sync/refresh & GET /api/cron/sync
  env.syncSecret = 'test-sync-secret-123';
  env.cronSecret = 'test-cron-secret-456';
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    const health = await fetch(`${baseUrl}/api/health`).then((r) => r.json());
    assert.equal(health.ok, true);

    const ghApi = await fetch(`${baseUrl}/api/github/repositories`).then((r) => r.json());
    assert.equal(ghApi.provider, 'github');
    assert.ok(ghApi.repositories.length > 0);

    const lcApi = await fetch(`${baseUrl}/api/leetcode/statistics`).then((r) => r.json());
    assert.equal(lcApi.provider, 'leetcode');
    assert.equal(typeof lcApi.statistics.totalSolved, 'number');

    const liApi = await fetch(`${baseUrl}/api/linkedin/updates`).then((r) => r.json());
    assert.equal(liApi.provider, 'linkedin');
    assert.ok(liApi.updates.length > 0);

    const statusApi = await fetch(`${baseUrl}/api/sync/status`).then((r) => r.json());
    assert.ok(statusApi.lastSuccessfulSyncAt);

    // Unauthorized manual refresh must fail with 401
    const unauthRes = await fetch(`${baseUrl}/api/sync/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target: 'github' })
    });
    assert.equal(unauthRes.status, 401);

    // Authorized manual refresh must succeed with 200
    const authRes = await fetch(`${baseUrl}/api/sync/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer test-sync-secret-123'
      },
      body: JSON.stringify({ target: 'all' })
    });
    assert.equal(authRes.status, 200);
    const refreshBody = await authRes.json();
    assert.equal(refreshBody.ok, true);
    assert.equal(refreshBody.results.github.ok, true);
    assert.equal(refreshBody.results.leetcode.ok, true);

    // Cron endpoint auth check
    const unauthCron = await fetch(`${baseUrl}/api/cron/sync`);
    assert.equal(unauthCron.status, 401);

    const authCron = await fetch(`${baseUrl}/api/cron/sync`, {
      headers: { Authorization: 'Bearer test-cron-secret-456' }
    });
    assert.equal(authCron.status, 200);
    const cronBody = await authCron.json();
    assert.equal(cronBody.ok, true);

    // 7. Verify deployment config, schema RLS, workflow concurrency & env template safety
    assert.equal(hasSupabaseConfig({ supabaseUrl: 'not-a-url', supabaseServiceRoleKey: 'key' }), false);

    const vercelCfg = JSON.parse(
      fs.readFileSync(path.join(PROJECT_ROOT, 'vercel.json'), 'utf8')
    );
    assert.equal(vercelCfg.crons[0].path, '/api/cron/sync');
    assert.equal(vercelCfg.crons[0].schedule, '0 2 * * *');
    assert.ok(vercelCfg.rewrites.some((r) => r.source === '/api/(.*)' && r.destination === '/api/index.js'));

    const schemaSql = fs.readFileSync(
      path.join(PROJECT_ROOT, 'backend', 'supabase', 'schema.sql'),
      'utf8'
    );
    for (const tbl of [
      'github_repositories',
      'leetcode_statistics',
      'linkedin_updates',
      'sync_status'
    ]) {
      assert.ok(schemaSql.includes(`CREATE TABLE IF NOT EXISTS public.${tbl}`));
      assert.ok(schemaSql.includes(`ALTER TABLE public.${tbl} ENABLE ROW LEVEL SECURITY`));
      assert.ok(schemaSql.includes(`REVOKE ALL ON public.${tbl} FROM anon, authenticated`));
    }

    const wfYml = fs.readFileSync(
      path.join(PROJECT_ROOT, '.github', 'workflows', 'sync-portfolio.yml'),
      'utf8'
    );
    assert.ok(wfYml.includes("cron: '0 */6 * * *'"));
    assert.ok(wfYml.includes('workflow_dispatch:'));
    assert.ok(wfYml.includes('concurrency:'));

    const envExample = fs.readFileSync(path.join(PROJECT_ROOT, '.env.example'), 'utf8');
    for (const key of [
      'SUPABASE_URL=',
      'SUPABASE_SERVICE_ROLE_KEY=',
      'GITHUB_TOKEN=',
      'SYNC_SECRET=',
      'CRON_SECRET=',
      'LINKEDIN_ACCESS_TOKEN=',
      'LINKEDIN_PERSON_URN='
    ]) {
      assert.ok(envExample.includes(key));
    }
    assert.equal(envExample.includes('VITE_SUPABASE_SERVICE_ROLE_KEY'), false);
    assert.equal(envExample.includes('VITE_GITHUB_TOKEN'), false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }

  console.log('ALL BACKEND TESTS PASSED:', {
    ghRepos: gh.repos.length,
    lcSolved: lc.totalSolved,
    liUpdates: li.updates.length,
    mockSupabaseDedupe: 'verified',
    failureFallback: 'verified',
    authGuard401And200: 'verified'
  });
}

runTests().catch((err) => {
  console.error('BACKEND TEST FAILED:', err);
  process.exit(1);
});

