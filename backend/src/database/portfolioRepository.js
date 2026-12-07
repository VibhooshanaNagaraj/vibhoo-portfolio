import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { BACKEND_ROOT, env, PROJECT_ROOT } from '../config/env.js';
import { getSupabaseClient } from '../config/supabase.js';

const LOCAL_DB_PATH = process.env.VERCEL
  ? '/tmp/vibhooshana-portfolio-db.json'
  : path.join(BACKEND_ROOT, 'data', 'db-fallback.json');

const SEED_SNAPSHOT_PATH = path.join(PROJECT_ROOT, 'public', 'data', 'portfolio-sync.json');

function emptyLocalDb() {
  return {
    github_repositories: [],
    leetcode_statistics: null,
    linkedin_updates: [],
    sync_status: {}
  };
}

/**
 * Persistence layer supporting live Supabase PostgreSQL upserts (when configured)
 * cleanly falling back to an atomic local JSON database file with identical upsert semantics.
 */
export class PortfolioRepository {
  constructor(supabaseClient = getSupabaseClient(), localFilePath = LOCAL_DB_PATH) {
    this.supabase = supabaseClient;
    this.localFilePath = localFilePath;
  }

  getMode() {
    return {
      provider: 'supabase',
      configured: Boolean(this.supabase),
      mode: this.supabase ? 'supabase-postgres' : 'local-file-fallback'
    };
  }

  async #readLocalDb() {
    try {
      if (existsSync(this.localFilePath)) {
        const raw = await readFile(this.localFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        return { ...emptyLocalDb(), ...parsed };
      }

      // Hydrate initial seed from committed build-time snapshot if available
      if (existsSync(SEED_SNAPSHOT_PATH)) {
        const rawSeed = await readFile(SEED_SNAPSHOT_PATH, 'utf8');
        const seed = JSON.parse(rawSeed);
        const initial = emptyLocalDb();

        if (Array.isArray(seed.github?.repos)) {
          initial.github_repositories = seed.github.repos.map((r) => ({
            github_repo_id: r.id,
            username: seed.github.profile?.username || env.githubUsername,
            name: r.name,
            full_name: `${seed.github.profile?.username || env.githubUsername}/${r.name}`,
            description: r.description || '',
            language: r.language || null,
            stars: r.stars ?? 0,
            forks: r.forks ?? 0,
            html_url: r.htmlUrl,
            homepage: r.homepage || '',
            topics: r.topics || [],
            is_archived: false,
            repo_created_at: r.createdAt || null,
            repo_updated_at: r.updatedAt || null,
            repo_pushed_at: r.pushedAt || null,
            synced_at: seed.github.lastUpdated || seed.lastSyncedAt || null
          }));
          initial.sync_status.github = {
            provider: 'github',
            status: seed.github.status || 'ok',
            stale: Boolean(seed.github.stale),
            source: seed.github.source || 'github-rest-public',
            api_connected: true,
            metadata: seed.github.profile || {},
            error_message: seed.github.error || null,
            last_successful_sync_at: seed.github.lastUpdated || null,
            last_attempt_at: seed.github.lastAttemptAt || seed.lastSyncedAt || null
          };
        }

        if (seed.leetcode && typeof seed.leetcode.totalSolved === 'number') {
          initial.leetcode_statistics = {
            username: seed.leetcode.username || env.leetcodeUsername,
            profile_url: seed.leetcode.profileUrl,
            total_solved: seed.leetcode.totalSolved,
            total_questions: seed.leetcode.totalQuestions,
            easy_solved: seed.leetcode.easySolved,
            total_easy: seed.leetcode.totalEasy,
            medium_solved: seed.leetcode.mediumSolved,
            total_medium: seed.leetcode.totalMedium,
            hard_solved: seed.leetcode.hardSolved,
            total_hard: seed.leetcode.totalHard,
            ranking: seed.leetcode.ranking,
            total_submissions: seed.leetcode.totalSubmissions,
            accepted_submissions: seed.leetcode.acceptedSubmissions,
            streak: seed.leetcode.streak,
            total_active_days: seed.leetcode.totalActiveDays,
            recent_submissions: seed.leetcode.recentSubmissions || [],
            recent_activity_days: seed.leetcode.recentActivityDays || [],
            source: seed.leetcode.source || 'seed-snapshot',
            last_successful_sync_at: seed.leetcode.lastUpdated || null
          };
          initial.sync_status.leetcode = {
            provider: 'leetcode',
            status: seed.leetcode.status || 'ok',
            stale: Boolean(seed.leetcode.stale),
            source: seed.leetcode.source || 'seed-snapshot',
            api_connected: true,
            metadata: {},
            error_message: seed.leetcode.error || null,
            last_successful_sync_at: seed.leetcode.lastUpdated || null,
            last_attempt_at: seed.leetcode.lastAttemptAt || seed.lastSyncedAt || null
          };
        }

        if (Array.isArray(seed.linkedin?.updates)) {
          initial.linkedin_updates = seed.linkedin.updates.map((u) => ({
            external_id: u.id,
            category: u.category || 'Update',
            title: u.title,
            summary: u.summary || '',
            post_url: u.postUrl,
            embed_url: u.embedUrl || '',
            published_at: u.date || null,
            tags: u.tags || [],
            source_mode: seed.linkedin.mode || 'structured-json-fallback',
            synced_at: seed.linkedin.lastUpdated || null
          }));
          initial.sync_status.linkedin = {
            provider: 'linkedin',
            status: seed.linkedin.status || 'fallback',
            stale: Boolean(seed.linkedin.stale),
            source: seed.linkedin.mode || 'structured-json-fallback',
            api_connected: Boolean(seed.linkedin.apiConnected),
            metadata: {
              profileUrl: seed.linkedin.profileUrl || env.linkedinProfileUrl,
              notice: seed.linkedin.notice || null
            },
            error_message: seed.linkedin.error || null,
            last_successful_sync_at: seed.linkedin.lastUpdated || null,
            last_attempt_at: seed.linkedin.lastAttemptAt || seed.lastSyncedAt || null
          };
        }

        return initial;
      }
    } catch {
      // Fallback safely to empty state
    }
    return emptyLocalDb();
  }

  async #writeLocalDb(db) {
    try {
      await mkdir(path.dirname(this.localFilePath), { recursive: true });
      await writeFile(this.localFilePath, `${JSON.stringify(db, null, 2)}\n`, 'utf8');
    } catch {
      // Ignore read-only filesystem edge cases cleanly
    }
  }

  async saveGitHubData({ username, profile, repos, statusRecord }) {
    const rows = repos.map((repo) => ({
      github_repo_id: repo.id,
      username,
      name: repo.name,
      full_name: repo.fullName || `${username}/${repo.name}`,
      description: repo.description || '',
      language: repo.language || null,
      stars: repo.stars ?? 0,
      forks: repo.forks ?? 0,
      html_url: repo.htmlUrl,
      homepage: repo.homepage || '',
      topics: Array.isArray(repo.topics) ? repo.topics : [],
      is_archived: Boolean(repo.archived),
      repo_created_at: repo.createdAt || null,
      repo_updated_at: repo.updatedAt || null,
      repo_pushed_at: repo.pushedAt || null,
      synced_at: statusRecord.last_successful_sync_at
    }));

    if (this.supabase) {
      if (rows.length > 0) {
        const table = this.supabase.from('github_repositories');
        const { error: upsertErr } = await table.upsert(rows, {
          onConflict: 'github_repo_id'
        });
        if (upsertErr) throw new Error(`Supabase GitHub upsert failed: ${upsertErr.message}`);

        // Remove repos that were deleted or made private on GitHub if supported by client
        const deleteChain = typeof table.delete === 'function' ? table.delete() : null;
        if (deleteChain && typeof deleteChain.eq === 'function') {
          const activeIds = `(${rows.map((r) => r.github_repo_id).join(',')})`;
          await deleteChain.eq('username', username).not('github_repo_id', 'in', activeIds);
        }
      }

      const { error: statusErr } = await this.supabase
        .from('sync_status')
        .upsert(
          {
            provider: 'github',
            ...statusRecord,
            metadata: profile || {},
            updated_at: new Date().toISOString()
          },
          { onConflict: 'provider' }
        );
      if (statusErr) throw new Error(`Supabase sync_status upsert failed: ${statusErr.message}`);
      return;
    }

    const db = await this.#readLocalDb();
    db.github_repositories = rows
      .slice()
      .sort(
        (a, b) =>
          new Date(b.repo_pushed_at || b.repo_updated_at || 0).getTime() -
          new Date(a.repo_pushed_at || a.repo_updated_at || 0).getTime()
      );
    db.sync_status.github = {
      provider: 'github',
      ...statusRecord,
      metadata: profile || {},
      updated_at: new Date().toISOString()
    };
    await this.#writeLocalDb(db);
  }

  async getGitHubData() {
    if (this.supabase) {
      try {
        const [{ data: repos, error: repoErr }, { data: syncRow, error: statusErr }] =
          await Promise.all([
            this.supabase
              .from('github_repositories')
              .select('*')
              .order('repo_pushed_at', { ascending: false })
              .limit(12),
            this.supabase.from('sync_status').select('*').eq('provider', 'github').maybeSingle()
          ]);
        if (repoErr) throw new Error(repoErr.message);
        if (statusErr) throw new Error(statusErr.message);

        return {
          sync: syncRow || null,
          profile: syncRow?.metadata || null,
          repositories: (repos || []).map(mapGitHubRowToClient)
        };
      } catch {
        // Fall through cleanly to cached local fallback snapshot if Supabase is unreachable
      }
    }

    const db = await this.#readLocalDb();
    const syncRow = db.sync_status?.github || null;
    return {
      sync: syncRow,
      profile: syncRow?.metadata || null,
      repositories: (db.github_repositories || [])
        .slice()
        .sort(
          (a, b) =>
            new Date(b.repo_pushed_at || b.repo_updated_at || 0).getTime() -
            new Date(a.repo_pushed_at || a.repo_updated_at || 0).getTime()
        )
        .slice(0, 12)
        .map(mapGitHubRowToClient)
    };
  }

  async saveLeetCodeData({ statistics, statusRecord }) {
    const row = {
      username: statistics.username,
      profile_url: statistics.profileUrl,
      total_solved: statistics.totalSolved,
      total_questions: statistics.totalQuestions,
      easy_solved: statistics.easySolved,
      total_easy: statistics.totalEasy,
      medium_solved: statistics.mediumSolved,
      total_medium: statistics.totalMedium,
      hard_solved: statistics.hardSolved,
      total_hard: statistics.totalHard,
      ranking: statistics.ranking,
      total_submissions: statistics.totalSubmissions,
      accepted_submissions: statistics.acceptedSubmissions,
      acceptance_rate: statistics.acceptanceRate ?? null,
      streak: statistics.streak,
      total_active_days: statistics.totalActiveDays,
      recent_submissions: statistics.recentSubmissions || [],
      recent_activity_days: statistics.recentActivityDays || [],
      source: statistics.source,
      last_successful_sync_at: statusRecord.last_successful_sync_at,
      updated_at: new Date().toISOString()
    };

    if (this.supabase) {
      const { error: upsertErr } = await this.supabase
        .from('leetcode_statistics')
        .upsert(row, { onConflict: 'username' });
      if (upsertErr) throw new Error(`Supabase LeetCode upsert failed: ${upsertErr.message}`);

      const { error: statusErr } = await this.supabase
        .from('sync_status')
        .upsert(
          {
            provider: 'leetcode',
            ...statusRecord,
            metadata: {},
            updated_at: new Date().toISOString()
          },
          { onConflict: 'provider' }
        );
      if (statusErr) throw new Error(`Supabase sync_status upsert failed: ${statusErr.message}`);
      return;
    }

    const db = await this.#readLocalDb();
    db.leetcode_statistics = row;
    db.sync_status.leetcode = {
      provider: 'leetcode',
      ...statusRecord,
      metadata: {},
      updated_at: new Date().toISOString()
    };
    await this.#writeLocalDb(db);
  }

  async getLeetCodeData() {
    if (this.supabase) {
      try {
        const [{ data: statRow, error: statErr }, { data: syncRow, error: statusErr }] =
          await Promise.all([
            this.supabase
              .from('leetcode_statistics')
              .select('*')
              .eq('username', env.leetcodeUsername)
              .maybeSingle(),
            this.supabase.from('sync_status').select('*').eq('provider', 'leetcode').maybeSingle()
          ]);
        if (statErr) throw new Error(statErr.message);
        if (statusErr) throw new Error(statusErr.message);
        return {
          sync: syncRow || null,
          statistics: statRow ? mapLeetCodeRowToClient(statRow) : null
        };
      } catch {
        // Fall through cleanly to cached local fallback snapshot if Supabase is unreachable
      }
    }

    const db = await this.#readLocalDb();
    return {
      sync: db.sync_status?.leetcode || null,
      statistics: db.leetcode_statistics ? mapLeetCodeRowToClient(db.leetcode_statistics) : null
    };
  }

  async saveLinkedInData({ updates, statusRecord, metadata }) {
    const rows = updates.map((item) => ({
      external_id: item.id,
      category: item.category || 'Update',
      title: item.title,
      summary: item.summary || '',
      post_url: item.postUrl,
      embed_url: item.embedUrl || '',
      published_at: item.date || null,
      tags: Array.isArray(item.tags) ? item.tags : [],
      source_mode: statusRecord.source || 'structured-json-fallback',
      synced_at: statusRecord.last_successful_sync_at
    }));

    if (this.supabase) {
      if (rows.length > 0) {
        const { error: upsertErr } = await this.supabase
          .from('linkedin_updates')
          .upsert(rows, { onConflict: 'external_id' });
        if (upsertErr) throw new Error(`Supabase LinkedIn upsert failed: ${upsertErr.message}`);
      }

      const { error: statusErr } = await this.supabase
        .from('sync_status')
        .upsert(
          {
            provider: 'linkedin',
            ...statusRecord,
            metadata: metadata || {},
            updated_at: new Date().toISOString()
          },
          { onConflict: 'provider' }
        );
      if (statusErr) throw new Error(`Supabase sync_status upsert failed: ${statusErr.message}`);
      return;
    }

    const db = await this.#readLocalDb();
    db.linkedin_updates = rows
      .slice()
      .sort(
        (a, b) =>
          new Date(b.published_at || 0).getTime() - new Date(a.published_at || 0).getTime()
      );
    db.sync_status.linkedin = {
      provider: 'linkedin',
      ...statusRecord,
      metadata: metadata || {},
      updated_at: new Date().toISOString()
    };
    await this.#writeLocalDb(db);
  }

  async getLinkedInData() {
    if (this.supabase) {
      try {
        const [{ data: rows, error: listErr }, { data: syncRow, error: statusErr }] =
          await Promise.all([
            this.supabase
              .from('linkedin_updates')
              .select('*')
              .order('published_at', { ascending: false }),
            this.supabase.from('sync_status').select('*').eq('provider', 'linkedin').maybeSingle()
          ]);
        if (listErr) throw new Error(listErr.message);
        if (statusErr) throw new Error(statusErr.message);
        return {
          sync: syncRow || null,
          updates: (rows || []).map(mapLinkedInRowToClient)
        };
      } catch {
        // Fall through cleanly to cached local fallback snapshot if Supabase is unreachable
      }
    }

    const db = await this.#readLocalDb();
    return {
      sync: db.sync_status?.linkedin || null,
      updates: (db.linkedin_updates || [])
        .slice()
        .sort((a, b) => new Date(b.published_at || 0).getTime() - new Date(a.published_at || 0).getTime())
        .map(mapLinkedInRowToClient)
    };
  }

  /**
   * Records a failed sync attempt while strictly retaining previously stored valid data
   * and original `last_successful_sync_at` timestamp.
   */
  async recordSyncFailure(provider, errorMessage) {
    const nowIso = new Date().toISOString();

    if (this.supabase) {
      try {
        const { data: existing } = await this.supabase
          .from('sync_status')
          .select('*')
          .eq('provider', provider)
          .maybeSingle();

        const hasPriorSuccess = Boolean(existing?.last_successful_sync_at);
        const { error } = await this.supabase.from('sync_status').upsert(
          {
            provider,
            status: hasPriorSuccess ? 'cached-fallback' : 'error',
            stale: hasPriorSuccess,
            source: existing?.source || null,
            api_connected: Boolean(existing?.api_connected),
            metadata: existing?.metadata || {},
            error_message: errorMessage,
            last_successful_sync_at: existing?.last_successful_sync_at || null,
            last_attempt_at: nowIso,
            updated_at: nowIso
          },
          { onConflict: 'provider' }
        );
        if (!error) return;
      } catch {
        // Fall through cleanly to local fallback record if Supabase itself is unreachable
      }
    }

    const db = await this.#readLocalDb();
    const existing = db.sync_status?.[provider] || null;
    const hasPriorSuccess = Boolean(existing?.last_successful_sync_at);
    db.sync_status[provider] = {
      provider,
      status: hasPriorSuccess ? 'cached-fallback' : 'error',
      stale: hasPriorSuccess,
      source: existing?.source || null,
      api_connected: Boolean(existing?.api_connected),
      metadata: existing?.metadata || {},
      error_message: errorMessage,
      last_successful_sync_at: existing?.last_successful_sync_at || null,
      last_attempt_at: nowIso,
      updated_at: nowIso
    };
    await this.#writeLocalDb(db);
  }

  async getSyncStatus() {
    let rows = {};
    let modeInfo = this.getMode();
    if (this.supabase) {
      try {
        const { data, error } = await this.supabase.from('sync_status').select('*');
        if (error) throw new Error(error.message);
        for (const r of data || []) {
          rows[r.provider] = r;
        }
      } catch {
        const db = await this.#readLocalDb();
        rows = db.sync_status || {};
        modeInfo = { provider: 'supabase', configured: true, mode: 'local-file-fallback' };
      }
    } else {
      const db = await this.#readLocalDb();
      rows = db.sync_status || {};
    }

    const timestamps = ['github', 'leetcode', 'linkedin']
      .map((k) => rows[k]?.last_successful_sync_at)
      .filter(Boolean)
      .map((iso) => new Date(iso).getTime())
      .filter((t) => !Number.isNaN(t));

    const lastSuccessfulSyncAt =
      timestamps.length > 0 ? new Date(Math.max(...timestamps)).toISOString() : null;

    return {
      database: modeInfo,
      lastSuccessfulSyncAt,
      providers: {
        github: rows.github || null,
        leetcode: rows.leetcode || null,
        linkedin: rows.linkedin || null
      }
    };
  }
}

function mapGitHubRowToClient(row) {
  return {
    id: row.github_repo_id,
    name: row.name,
    fullName: row.full_name,
    description: row.description || '',
    language: row.language || null,
    stars: row.stars ?? 0,
    forks: row.forks ?? 0,
    htmlUrl: row.html_url,
    homepage: row.homepage || '',
    topics: Array.isArray(row.topics) ? row.topics : [],
    createdAt: row.repo_created_at || null,
    updatedAt: row.repo_updated_at || null,
    pushedAt: row.repo_pushed_at || null
  };
}

function mapLeetCodeRowToClient(row) {
  const computedRate =
    typeof row.acceptance_rate === 'number'
      ? Number(row.acceptance_rate)
      : row.acceptance_rate !== null && row.acceptance_rate !== undefined && !Number.isNaN(Number(row.acceptance_rate))
      ? Number(row.acceptance_rate)
      : typeof row.accepted_submissions === 'number' &&
        typeof row.total_submissions === 'number' &&
        row.total_submissions > 0
      ? Number(((row.accepted_submissions / row.total_submissions) * 100).toFixed(1))
      : null;

  return {
    username: row.username,
    profileUrl: row.profile_url,
    totalSolved: row.total_solved,
    totalQuestions: row.total_questions,
    easySolved: row.easy_solved,
    totalEasy: row.total_easy,
    mediumSolved: row.medium_solved,
    totalMedium: row.total_medium,
    hardSolved: row.hard_solved,
    totalHard: row.total_hard,
    ranking: row.ranking,
    totalSubmissions: row.total_submissions,
    acceptedSubmissions: row.accepted_submissions,
    acceptanceRate: computedRate,
    streak: row.streak,
    totalActiveDays: row.total_active_days,
    recentSubmissions: Array.isArray(row.recent_submissions) ? row.recent_submissions : [],
    recentActivityDays: Array.isArray(row.recent_activity_days) ? row.recent_activity_days : [],
    source: row.source,
    lastSuccessfulSyncAt: row.last_successful_sync_at
  };
}

function mapLinkedInRowToClient(row) {
  return {
    id: row.external_id,
    category: row.category,
    title: row.title,
    summary: row.summary || '',
    postUrl: row.post_url,
    embedUrl: row.embed_url || '',
    date: row.published_at || null,
    tags: Array.isArray(row.tags) ? row.tags : []
  };
}

export const portfolioRepository = new PortfolioRepository();

