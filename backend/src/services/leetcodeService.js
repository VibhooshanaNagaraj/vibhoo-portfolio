import { env } from '../config/env.js';
import { fetchJsonWithRetry } from './httpClient.js';

function computeAcceptanceRate(accepted, total, fallbackRate) {
  if (typeof accepted === 'number' && typeof total === 'number' && total > 0) {
    return Number(((accepted / total) * 100).toFixed(1));
  }
  if (typeof fallbackRate === 'number' && Number.isFinite(fallbackRate)) {
    return Number(fallbackRate.toFixed(1));
  }
  return null;
}

async function fetchFromGraphQL(username) {
  const query = `query userProfile($username: String!) {
    matchedUser(username: $username) {
      username
      profile { ranking reputation }
      submitStats: submitStatsGlobal {
        acSubmissionNum { difficulty count submissions }
        totalSubmissionNum { difficulty count submissions }
      }
      userCalendar { streak totalActiveDays activeYears submissionCalendar }
    }
    allQuestionsCount { difficulty count }
    recentSubmissionList(username: $username, limit: 8) {
      title
      titleSlug
      timestamp
      statusDisplay
      lang
    }
  }`;

  const payload = await fetchJsonWithRetry(
    'https://leetcode.com/graphql',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Referer: 'https://leetcode.com',
        'User-Agent': 'vibhooshana-portfolio-backend'
      },
      body: JSON.stringify({ query, variables: { username } })
    },
    { retries: 1 }
  );

  const user = payload?.data?.matchedUser;
  if (!user) {
    throw new Error(`LeetCode profile "${username}" not found.`);
  }

  const allCounts = Object.fromEntries(
    (payload?.data?.allQuestionsCount || []).map((q) => [q.difficulty, q.count])
  );
  const acMap = Object.fromEntries(
    (user.submitStats?.acSubmissionNum || []).map((s) => [s.difficulty, s])
  );
  const totalMap = Object.fromEntries(
    (user.submitStats?.totalSubmissionNum || []).map((s) => [s.difficulty, s])
  );

  let calendarEntries = [];
  try {
    const cal =
      typeof user.userCalendar?.submissionCalendar === 'string'
        ? JSON.parse(user.userCalendar.submissionCalendar)
        : user.userCalendar?.submissionCalendar || {};
    calendarEntries = Object.entries(cal)
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .slice(-14)
      .map(([ts, count]) => ({ timestamp: Number(ts), count: Number(count) }));
  } catch {
    calendarEntries = [];
  }

  return {
    source: 'leetcode-official-graphql',
    username: user.username || username,
    profileUrl: `https://leetcode.com/u/${encodeURIComponent(username)}/`,
    totalSolved: acMap.All?.count ?? null,
    totalQuestions: allCounts.All ?? null,
    easySolved: acMap.Easy?.count ?? null,
    totalEasy: allCounts.Easy ?? null,
    mediumSolved: acMap.Medium?.count ?? null,
    totalMedium: allCounts.Medium ?? null,
    hardSolved: acMap.Hard?.count ?? null,
    totalHard: allCounts.Hard ?? null,
    ranking: typeof user.profile?.ranking === 'number' ? user.profile.ranking : null,
    totalSubmissions: totalMap.All?.submissions ?? null,
    acceptedSubmissions: acMap.All?.submissions ?? null,
    acceptanceRate: computeAcceptanceRate(
      acMap.All?.submissions ?? null,
      totalMap.All?.submissions ?? null,
      null
    ),
    streak:
      typeof user.userCalendar?.streak === 'number' ? user.userCalendar.streak : null,
    totalActiveDays:
      typeof user.userCalendar?.totalActiveDays === 'number'
        ? user.userCalendar.totalActiveDays
        : null,
    recentSubmissions: Array.isArray(payload?.data?.recentSubmissionList)
      ? payload.data.recentSubmissionList.slice(0, 6).map((item) => ({
          title: item.title,
          titleSlug: item.titleSlug,
          timestamp: Number(item.timestamp),
          statusDisplay: item.statusDisplay,
          lang: item.lang
        }))
      : [],
    recentActivityDays: calendarEntries
  };
}

async function fetchFromPublicMirrors(username) {
  const [faisalRes, alfaProfileRes, alfaCalRes] = await Promise.allSettled([
    fetchJsonWithRetry(
      `https://leetcode-api-faisalshohag.vercel.app/${encodeURIComponent(username)}`,
      {},
      { retries: 1 }
    ),
    fetchJsonWithRetry(
      `https://alfa-leetcode-api.onrender.com/userProfile/${encodeURIComponent(username)}`,
      {},
      { retries: 1 }
    ),
    fetchJsonWithRetry(
      `https://alfa-leetcode-api.onrender.com/${encodeURIComponent(username)}/calendar`,
      {},
      { retries: 1 }
    )
  ]);

  const faisalOk =
    faisalRes.status === 'fulfilled' && typeof faisalRes.value?.totalSolved === 'number';
  const alfaOk =
    alfaProfileRes.status === 'fulfilled' &&
    typeof alfaProfileRes.value?.totalSolved === 'number';

  if (!faisalOk && !alfaOk) {
    throw new Error('All public LeetCode statistics sources are temporarily unavailable.');
  }

  const data = faisalOk ? faisalRes.value : alfaProfileRes.value;
  const calData = alfaCalRes.status === 'fulfilled' ? alfaCalRes.value : null;

  const totalSubAll = Array.isArray(data.totalSubmissions)
    ? data.totalSubmissions.find((s) => s.difficulty === 'All')
    : null;
  const acSubAll = Array.isArray(data.matchedUserStats?.acSubmissionNum)
    ? data.matchedUserStats.acSubmissionNum.find((s) => s.difficulty === 'All')
    : null;

  const calRaw = data.submissionCalendar || calData?.submissionCalendar || {};
  const parsedCal =
    typeof calRaw === 'string'
      ? (() => {
          try {
            return JSON.parse(calRaw);
          } catch {
            return {};
          }
        })()
      : calRaw;

  const calendarEntries = Object.entries(parsedCal || {})
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .slice(-14)
    .map(([ts, count]) => ({ timestamp: Number(ts), count: Number(count) }));

  return {
    source: faisalOk ? 'leetcode-faisal-mirror' : 'leetcode-alfa-mirror',
    username,
    profileUrl: `https://leetcode.com/u/${encodeURIComponent(username)}/`,
    totalSolved: data.totalSolved ?? null,
    totalQuestions: data.totalQuestions ?? null,
    easySolved: data.easySolved ?? null,
    totalEasy: data.totalEasy ?? null,
    mediumSolved: data.mediumSolved ?? null,
    totalMedium: data.totalMedium ?? null,
    hardSolved: data.hardSolved ?? null,
    totalHard: data.totalHard ?? null,
    ranking: typeof data.ranking === 'number' ? data.ranking : null,
    totalSubmissions:
      typeof totalSubAll?.submissions === 'number' ? totalSubAll.submissions : null,
    acceptedSubmissions:
      typeof acSubAll?.submissions === 'number' ? acSubAll.submissions : null,
    acceptanceRate: computeAcceptanceRate(
      typeof acSubAll?.submissions === 'number' ? acSubAll.submissions : null,
      typeof totalSubAll?.submissions === 'number' ? totalSubAll.submissions : null,
      typeof data.acceptanceRate === 'number' ? data.acceptanceRate : null
    ),
    streak: typeof calData?.streak === 'number' ? calData.streak : null,
    totalActiveDays:
      typeof calData?.totalActiveDays === 'number' ? calData.totalActiveDays : null,
    recentSubmissions: Array.isArray(data.recentSubmissions)
      ? data.recentSubmissions.slice(0, 6).map((item) => ({
          title: item.title,
          titleSlug: item.titleSlug,
          timestamp: Number(item.timestamp),
          statusDisplay: item.statusDisplay,
          lang: item.lang
        }))
      : [],
    recentActivityDays: calendarEntries
  };
}

/**
 * Retrieves real LeetCode coding statistics (official GraphQL first, public mirror fallback).
 * Missing metrics are kept strictly null and never fabricated.
 */
export async function fetchLeetCodeIntegration({
  username = env.leetcodeUsername
} = {}) {
  try {
    return await fetchFromGraphQL(username);
  } catch {
    return await fetchFromPublicMirrors(username);
  }
}

