import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const BACKEND_ROOT = path.resolve(__dirname, '..', '..');
export const PROJECT_ROOT = path.resolve(BACKEND_ROOT, '..');

// Load root .env first, then backend/.env if present (never commits or exposes secrets to frontend)
dotenv.config({ path: path.join(PROJECT_ROOT, '.env') });
dotenv.config({ path: path.join(BACKEND_ROOT, '.env'), override: true });

const rawPort = Number(process.env.PORT || 5000);

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number.isFinite(rawPort) && rawPort > 0 ? rawPort : 5000,
  frontendOrigin: process.env.FRONTEND_ORIGIN || '',
  isServerless: Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY),

  // Supabase (server-side service role only — never prefixed with VITE_)
  supabaseUrl: (process.env.SUPABASE_URL || '').trim(),
  supabaseServiceRoleKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),

  // Sync protection secrets
  syncSecret: (process.env.SYNC_SECRET || '').trim(),
  cronSecret: (process.env.CRON_SECRET || '').trim(),

  // Integration sources
  githubUsername: (process.env.GITHUB_USERNAME || 'VibhooshanaNagaraj').trim(),
  githubToken: (process.env.GITHUB_TOKEN || '').trim(),
  leetcodeUsername: (process.env.LEETCODE_USERNAME || 'VibhooshanaNagaraj').trim(),
  linkedinProfileUrl: (
    process.env.LINKEDIN_PROFILE_URL ||
    'https://www.linkedin.com/in/vibhooshana-nagaraj-068202377/'
  ).trim(),
  linkedinAccessToken: (process.env.LINKEDIN_ACCESS_TOKEN || '').trim(),
  linkedinPersonUrn: (process.env.LINKEDIN_PERSON_URN || '').trim(),

  // Local scheduler cron expression (default: every 30 minutes in local development)
  syncCronSchedule: (process.env.SYNC_CRON_SCHEDULE || '*/30 * * * *').trim(),
  cacheTtlMs: Number(process.env.BACKEND_CACHE_TTL_MS || 15 * 60 * 1000)
};

export function hasSupabaseConfig(cfg = env) {
  return Boolean(
    cfg.supabaseUrl &&
      /^https?:\/\/.+/.test(cfg.supabaseUrl) &&
      cfg.supabaseServiceRoleKey
  );
}

