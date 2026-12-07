import { env } from '../config/env.js';
import { fetchJsonWithRetry, HttpStatusError } from './httpClient.js';

/**
 * Fetches live public profile metadata and repositories from the official GitHub REST API.
 */
export async function fetchGitHubIntegration({
  username = env.githubUsername,
  token = env.githubToken
} = {}) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'vibhooshana-portfolio-backend'
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let user;
  let rawRepos;
  try {
    [user, rawRepos] = await Promise.all([
      fetchJsonWithRetry(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers
      }),
      fetchJsonWithRetry(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=16&type=owner`,
        { headers }
      )
    ]);
  } catch (err) {
    if (err instanceof HttpStatusError && err.status === 403) {
      throw new Error('GitHub API rate limit reached temporarily.');
    }
    throw err;
  }

  const repos = (Array.isArray(rawRepos) ? rawRepos : [])
    .filter((r) => !r.private && r.name?.toLowerCase() !== username.toLowerCase())
    .sort(
      (a, b) =>
        new Date(b.pushed_at || b.updated_at).getTime() -
        new Date(a.pushed_at || a.updated_at).getTime()
    )
    .slice(0, 12)
    .map((repo) => ({
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name || `${username}/${repo.name}`,
      description: repo.description || '',
      language: repo.language || null,
      htmlUrl: repo.html_url,
      homepage: repo.homepage || '',
      stars: typeof repo.stargazers_count === 'number' ? repo.stargazers_count : 0,
      forks: typeof repo.forks_count === 'number' ? repo.forks_count : 0,
      archived: Boolean(repo.archived),
      createdAt: repo.created_at || null,
      updatedAt: repo.updated_at || null,
      pushedAt: repo.pushed_at || null,
      topics: Array.isArray(repo.topics) ? repo.topics.slice(0, 5) : []
    }));

  const profile = {
    username: user.login || username,
    profileUrl: user.html_url || `https://github.com/${username}`,
    publicRepos: typeof user.public_repos === 'number' ? user.public_repos : repos.length,
    followers: typeof user.followers === 'number' ? user.followers : 0,
    following: typeof user.following === 'number' ? user.following : 0,
    totalStars: repos.reduce((acc, r) => acc + r.stars, 0),
    totalForks: repos.reduce((acc, r) => acc + r.forks, 0)
  };

  return {
    source: token ? 'github-rest-authenticated' : 'github-rest-public',
    profile,
    repos
  };
}

