import crypto from 'node:crypto';
import { env } from '../config/env.js';

function safeCompare(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function extractToken(req) {
  const auth = req.headers?.authorization || '';
  if (auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  const headerSecret = req.headers?.['x-sync-secret'];
  return typeof headerSecret === 'string' ? headerSecret.trim() : '';
}

/**
 * Protects manual synchronization endpoints (`POST /api/sync/refresh`).
 * Fails closed (`503`) if SYNC_SECRET is unset and `401` when unauthorized.
 */
export function requireSyncSecret(req, res, next) {
  const configuredSecret = env.syncSecret;
  if (!configuredSecret) {
    return res.status(503).json({
      error:
        'Manual sync endpoint is disabled because SYNC_SECRET is not configured on the server.'
    });
  }

  const provided = extractToken(req);
  if (!safeCompare(provided, configuredSecret)) {
    return res.status(401).json({
      error: 'Unauthorized. Provide a valid Bearer token or x-sync-secret header.'
    });
  }

  return next();
}

/**
 * Protects scheduled Vercel Cron endpoints (`GET /api/cron/sync`).
 * Uses CRON_SECRET when set (Vercel injects Authorization: Bearer $CRON_SECRET automatically).
 * In local non-production without CRON_SECRET set, fails closed if called without secret in production.
 */
export function requireCronAuth(req, res, next) {
  const configuredCronSecret = env.cronSecret || env.syncSecret;
  if (!configuredCronSecret) {
    if (env.nodeEnv === 'production') {
      return res.status(503).json({
        error: 'CRON_SECRET is required for scheduled cron endpoints in production.'
      });
    }
    return next();
  }

  const provided = extractToken(req);
  if (!safeCompare(provided, configuredCronSecret)) {
    return res.status(401).json({ error: 'Unauthorized cron invocation.' });
  }

  return next();
}

