import { env } from '../config/env.js';

const DEFAULT_TIMEOUT_MS = env.isServerless ? 4500 : 8500;
const DEFAULT_RETRIES = env.isServerless ? 1 : 2;

export class HttpStatusError extends Error {
  constructor(status, url, message) {
    super(message || `HTTP ${status} from ${url}`);
    this.name = 'HttpStatusError';
    this.status = status;
    this.url = url;
  }
}

/**
 * Fetch JSON with timeout + transient retry handling (skips retrying client errors 400-499 except 429).
 * Uses tighter timeouts on serverless environments to stay comfortably within Vercel execution limits.
 */
export async function fetchJsonWithRetry(
  url,
  options = {},
  { timeoutMs = DEFAULT_TIMEOUT_MS, retries = DEFAULT_RETRIES } = {}
) {
  let lastError = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(url, { ...options, signal: controller.signal });
      if (!res.ok) {
        const err = new HttpStatusError(res.status, url);
        if (res.status >= 400 && res.status < 500 && res.status !== 429) {
          throw err;
        }
        throw err;
      }
      return await res.json();
    } catch (err) {
      lastError = err;
      const isNonRetryableClientErr =
        err instanceof HttpStatusError &&
        err.status >= 400 &&
        err.status < 500 &&
        err.status !== 429;

      if (isNonRetryableClientErr || attempt === retries) {
        throw err;
      }

      const backoffMs = 250 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, backoffMs));
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError;
}
