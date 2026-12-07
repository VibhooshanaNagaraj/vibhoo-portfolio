import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { env, PROJECT_ROOT } from '../config/env.js';
import { fetchJsonWithRetry } from './httpClient.js';

const STRUCTURED_JSON_PATH = path.join(PROJECT_ROOT, 'public', 'data', 'linkedin-updates.json');

export async function loadStructuredLinkedInUpdates() {
  if (!existsSync(STRUCTURED_JSON_PATH)) {
    return { profileUrl: env.linkedinProfileUrl, updates: [] };
  }
  const raw = await readFile(STRUCTURED_JSON_PATH, 'utf8');
  const parsed = JSON.parse(raw);
  return {
    profileUrl: parsed.profileUrl || env.linkedinProfileUrl,
    updates: Array.isArray(parsed.updates) ? parsed.updates : []
  };
}

/**
 * Retrieves official LinkedIn posts when server OAuth credentials are configured
 * (`LINKEDIN_ACCESS_TOKEN` + `LINKEDIN_PERSON_URN`), cleanly falling back to the
 * editable structured JSON/embed feed without scraping or auth bypassing.
 */
export async function fetchLinkedInIntegration({
  accessToken = env.linkedinAccessToken,
  personUrn = env.linkedinPersonUrn,
  profileUrl = env.linkedinProfileUrl
} = {}) {
  const fallback = await loadStructuredLinkedInUpdates();

  if (accessToken && personUrn) {
    const apiUrl = `https://api.linkedin.com/rest/posts?author=${encodeURIComponent(
      personUrn
    )}&q=author&count=8`;

    const json = await fetchJsonWithRetry(
      apiUrl,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Linkedin-Version': '202501',
          'X-Restli-Protocol-Version': '2.0.0'
        }
      },
      { retries: 1 }
    );

    const elements = Array.isArray(json?.elements) ? json.elements : [];
    const updates = elements.map((post, idx) => {
      const urn = post.id || `urn-${idx}`;
      const rawText = String(post.commentary || '').trim();
      const firstLine = rawText.split('\n')[0]?.slice(0, 96) || 'LinkedIn Update';
      return {
        id: urn,
        category: 'LinkedIn Post',
        title: firstLine,
        summary: rawText.slice(0, 220),
        date: post.publishedAt
          ? new Date(post.publishedAt).toISOString().slice(0, 10)
          : null,
        postUrl: `https://www.linkedin.com/feed/update/${encodeURIComponent(urn)}/`,
        embedUrl: `https://www.linkedin.com/embed/feed/update/${encodeURIComponent(urn)}`,
        tags: ['LinkedIn', 'Official API']
      };
    });

    return {
      apiConnected: true,
      mode: 'linkedin-official-api',
      profileUrl: fallback.profileUrl || profileUrl,
      notice: null,
      updates
    };
  }

  return {
    apiConnected: false,
    mode: 'structured-json-fallback',
    profileUrl: fallback.profileUrl || profileUrl,
    notice:
      'Official LinkedIn REST API credentials (LINKEDIN_ACCESS_TOKEN & LINKEDIN_PERSON_URN) are not configured. Displaying verified structured updates and post links.',
    updates: fallback.updates
  };
}

