import { env } from '../config/env.js';
import { portfolioRepository } from '../database/portfolioRepository.js';
import { getSchedulerInfo } from '../jobs/scheduler.js';
import {
  ensureFreshProviderData,
  runSynchronization
} from '../services/syncOrchestrator.js';

const VALID_TARGETS = new Set(['all', 'github', 'leetcode', 'linkedin']);

export async function getHealth(req, res) {
  res.status(200).json({
    ok: true,
    service: 'vibhooshana-portfolio-backend',
    environment: env.nodeEnv,
    database: portfolioRepository.getMode(),
    scheduler: getSchedulerInfo(),
    uptimeSeconds: Math.round(process.uptime())
  });
}

export async function getGitHubRepositories(req, res) {
  await ensureFreshProviderData('github');
  const { sync, profile, repositories } = await portfolioRepository.getGitHubData();

  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=900, stale-while-revalidate=3600');
  res.status(200).json({
    provider: 'github',
    status: sync?.status || (repositories.length > 0 ? 'ok' : 'empty'),
    stale: Boolean(sync?.stale),
    source: sync?.source || 'github-rest-public',
    error: sync?.error_message || null,
    lastUpdated: sync?.last_successful_sync_at || null,
    lastAttemptAt: sync?.last_attempt_at || null,
    profile: profile || {
      username: env.githubUsername,
      profileUrl: `https://github.com/${env.githubUsername}`,
      publicRepos: repositories.length,
      followers: 0,
      following: 0
    },
    repositories
  });
}

export async function getLeetCodeStatistics(req, res) {
  await ensureFreshProviderData('leetcode');
  const { sync, statistics } = await portfolioRepository.getLeetCodeData();

  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=900, stale-while-revalidate=3600');
  res.status(200).json({
    provider: 'leetcode',
    status: sync?.status || (statistics ? 'ok' : 'unavailable'),
    stale: Boolean(sync?.stale),
    source: statistics?.source || sync?.source || 'unavailable',
    error: sync?.error_message || null,
    lastUpdated: sync?.last_successful_sync_at || statistics?.lastSuccessfulSyncAt || null,
    lastAttemptAt: sync?.last_attempt_at || null,
    statistics
  });
}

export async function getLinkedInUpdates(req, res) {
  await ensureFreshProviderData('linkedin');
  const { sync, updates } = await portfolioRepository.getLinkedInData();

  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=900, stale-while-revalidate=3600');
  res.status(200).json({
    provider: 'linkedin',
    status: sync?.status || 'fallback',
    apiConnected: Boolean(sync?.api_connected),
    mode: sync?.source || 'structured-json-fallback',
    stale: Boolean(sync?.stale),
    error: sync?.error_message || null,
    notice:
      sync?.metadata?.notice ||
      'LinkedIn REST API requires LINKEDIN_ACCESS_TOKEN and LINKEDIN_PERSON_URN. Using verified structured updates.',
    lastUpdated: sync?.last_successful_sync_at || null,
    lastAttemptAt: sync?.last_attempt_at || null,
    profileUrl: sync?.metadata?.profileUrl || env.linkedinProfileUrl,
    updates
  });
}

export async function getSyncStatus(req, res) {
  const status = await portfolioRepository.getSyncStatus();
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    ...status,
    cacheTtlMinutes: Math.round(env.cacheTtlMs / 60000),
    scheduler: getSchedulerInfo()
  });
}

export async function refreshSync(req, res) {
  const rawTarget = (req.body?.target || req.query?.target || 'all').toString().toLowerCase();
  if (!VALID_TARGETS.has(rawTarget)) {
    return res.status(400).json({
      error: `Invalid sync target "${rawTarget}". Allowed values: all, github, leetcode, linkedin.`
    });
  }

  const outcome = await runSynchronization({ target: rawTarget });
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    ok: true,
    ...outcome
  });
}

export async function runCronSync(req, res) {
  const outcome = await runSynchronization({ target: 'all' });
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    ok: true,
    trigger: 'scheduled-cron',
    ...outcome
  });
}

