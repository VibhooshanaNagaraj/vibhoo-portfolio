import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Code2,
  Flame,
  GitBranch,
  Github,
  Layers,
  RefreshCw,
  Star
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import AnimatedCounter from '../components/AnimatedCounter';
import { RevealBlock, SectionHeader } from '../components/MotionPrimitives';
import { siteConfig } from '../data/siteConfig';
import { usePortfolioSync } from '../hooks/usePortfolioSync';
import { formatDateShort, formatDateTime } from '../services/portfolioSyncService';

export default function ProfilesSection() {
  const reduced = useReducedMotion();
  const { data, loading, refreshing, syncNow } = usePortfolioSync();

  const github = data?.github || null;
  const leetcode = data?.leetcode || null;

  const githubRepos = Array.isArray(github?.repos) ? github.repos.slice(0, 6) : [];
  const lcCalendarEntries = Array.isArray(leetcode?.recentActivityDays)
    ? leetcode.recentActivityDays.slice(-14)
    : [];
  const lcRecentSubmissions = Array.isArray(leetcode?.recentSubmissions)
    ? leetcode.recentSubmissions.slice(0, 4)
    : [];

  return (
    <section
      id="profiles"
      className="luxe-charcoal-bg border-t border-[#F5F5F5]/12 py-28 sm:py-36 lg:py-44"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16 xl:px-20">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader
            eyebrow="08 · Engineering Profiles & Activity"
            title="Live GitHub & LeetCode telemetry."
            subtitle="Centralized auto-synced repositories and verified problem-solving statistics with persistent caching—never fabricated."
          />

          {/* Centralized Background Sync Status Pill */}
          <RevealBlock className="mb-14 flex flex-wrap items-center gap-3 rounded-2xl border border-[#F5F5F5]/15 bg-[#0A0A0A]/80 px-4 py-3 backdrop-blur-md lg:mb-20">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F5F5F5]/85">
              <span className="h-2 w-2 rounded-full bg-[#FF1744] shadow-[0_0_8px_#FF1744]" />
              Auto-Sync
            </span>
            <span className="hidden h-3.5 w-px bg-[#F5F5F5]/15 sm:inline-block" />
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#F5F5F5]/70">
              <Clock className="h-3.5 w-3.5 text-[#FF1744]" />
              Last Updated: {formatDateTime(data?.lastSyncedAt)}
            </span>
            <button
              type="button"
              onClick={() => syncNow('all')}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FF1744]/40 bg-[#191919] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F5F5] transition-colors hover:border-[#FF1744] hover:bg-[#FF1744] disabled:opacity-60"
            >
              <RefreshCw className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Syncing' : 'Sync'}</span>
            </button>
          </RevealBlock>
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* GITHUB ACTIVITY CARD & LATEST REPOS (No Contribution Graph) */}
          <RevealBlock
            id="github-activity"
            className="luxe-glass-dark flex flex-col justify-between rounded-2xl p-8 transition-all duration-300 hover:border-[#FF1744]/55 hover:shadow-red-glow sm:p-10 lg:col-span-7"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5F5F5]/15 pb-5">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#FF1744]/35 bg-[#0A0A0A] text-[#FF1744]">
                    <Github className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF1744]">
                      GitHub Activity
                    </p>
                    <h3 className="font-serif text-2xl font-semibold text-[#F5F5F5]">
                      @{siteConfig.socials.githubUsername}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => syncNow('github')}
                    disabled={refreshing}
                    aria-label="Refresh GitHub statistics"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F5F5F5]/20 bg-[#0A0A0A] text-[#F5F5F5]/75 transition-colors hover:border-[#FF1744] hover:text-[#F5F5F5] disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                  </button>
                  <a
                    href={siteConfig.socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-luxe-primary inline-flex h-9 items-center gap-1.5 rounded-full px-4 font-mono text-[11px] uppercase tracking-[0.16em] transition-all"
                  >
                    <span>Profile</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {/* Stale / Cache Banner if live refresh failed while retaining prior data */}
              {github?.stale && github?.error && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FF1744]/35 bg-[#0A0A0A]/80 px-4 py-2.5 font-mono text-[11px] text-[#F5F5F5]/80">
                  <span className="flex items-center gap-2">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#FF1744]" />
                    <span>Live refresh unavailable — showing cached GitHub data.</span>
                  </span>
                  <span className="text-[#F5F5F5]/60">
                    Synced {formatDateTime(github.lastUpdated)}
                  </span>
                </div>
              )}

              {loading && !github?.profile ? (
                <div className="py-12 text-center font-mono text-xs uppercase tracking-[0.2em] text-[#F5F5F5]/70">
                  Fetching live GitHub repositories &amp; profile stats...
                </div>
              ) : github?.error && !github?.profile ? (
                <div className="my-6 rounded-xl border border-dashed border-[#F5F5F5]/25 bg-[#0A0A0A]/80 p-5 text-sm text-[#F5F5F5]/75">
                  <div className="flex items-center gap-2 font-medium text-[#F5F5F5]">
                    <AlertTriangle className="h-4 w-4 text-[#FF1744]" />
                    <span>{github.error}</span>
                  </div>
                  <p className="mt-2 text-xs">
                    Visit{' '}
                    <a
                      href={siteConfig.socials.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#FF1744] underline"
                    >
                      github.com/{siteConfig.socials.githubUsername}
                    </a>{' '}
                    directly to view all repositories.
                  </p>
                </div>
              ) : (
                <>
                  {/* Verified Live GitHub Metrics */}
                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-[#F5F5F5]/15 bg-[#0A0A0A]/80 p-4">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F5F5F5]/65">
                        Public Repos
                      </p>
                      <p className="mt-1 font-serif text-3xl font-semibold text-[#F5F5F5]">
                        <AnimatedCounter value={github?.profile?.publicRepos} />
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#F5F5F5]/15 bg-[#0A0A0A]/80 p-4">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F5F5F5]/65">
                        Followers
                      </p>
                      <p className="mt-1 font-serif text-3xl font-semibold text-[#F5F5F5]">
                        <AnimatedCounter value={github?.profile?.followers} />
                      </p>
                    </div>
                    <div className="col-span-2 rounded-xl border border-[#F5F5F5]/15 bg-[#0A0A0A]/80 p-4 sm:col-span-1">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F5F5F5]/65">
                        Following
                      </p>
                      <p className="mt-1 font-serif text-3xl font-semibold text-[#FF1744]">
                        <AnimatedCounter value={github?.profile?.following} />
                      </p>
                    </div>
                  </div>

                  {/* Latest Public Repositories (Sorted by Latest Update) */}
                  {githubRepos.length > 0 ? (
                    <div className="mt-6">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F5F5F5]/65">
                          Latest Public Repositories · Sorted by Update
                        </p>
                        {github?.lastUpdated && (
                          <span className="font-mono text-[10px] text-[#F5F5F5]/55">
                            Updated {formatDateTime(github.lastUpdated)}
                          </span>
                        )}
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {githubRepos.map((repo) => (
                          <a
                            key={repo.id}
                            href={repo.htmlUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex flex-col justify-between rounded-xl border border-[#F5F5F5]/15 bg-[#0A0A0A]/80 p-4 transition-all hover:border-[#FF1744]/55 hover:bg-[#191919]"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate font-mono text-xs font-medium text-[#F5F5F5] group-hover:text-[#FF1744]">
                                  {repo.name}
                                </span>
                                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#F5F5F5]/65 group-hover:text-[#FF1744]" />
                              </div>
                              {repo.description ? (
                                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#F5F5F5]/75">
                                  {repo.description}
                                </p>
                              ) : (
                                <p className="mt-1.5 text-xs italic text-[#F5F5F5]/45">
                                  Public GitHub repository
                                </p>
                              )}
                            </div>

                            <div className="mt-3 space-y-1.5 border-t border-[#F5F5F5]/10 pt-2.5 font-mono text-[10px] text-[#F5F5F5]/65">
                              <div className="flex items-center gap-3.5">
                                {repo.language && (
                                  <span className="text-[#FF1744]">{repo.language}</span>
                                )}
                                <span className="inline-flex items-center gap-1">
                                  <Star className="h-3 w-3 text-[#FF1744]" />
                                  {repo.stars}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <GitBranch className="h-3 w-3 text-[#FF1744]" />
                                  {repo.forks}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[9.5px] text-[#F5F5F5]/55">
                                <span>Created {formatDateShort(repo.createdAt)}</span>
                                <span>Updated {formatDateShort(repo.updatedAt)}</span>
                              </div>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 rounded-xl border border-dashed border-[#F5F5F5]/20 bg-[#0A0A0A]/80 p-6 text-center font-mono text-xs text-[#F5F5F5]/65">
                      No public repositories available to display yet.
                    </div>
                  )}
                </>
              )}
            </div>
          </RevealBlock>

          {/* LEETCODE CODING STATISTICS CARD */}
          <RevealBlock
            id="coding-stats"
            delay={0.08}
            className="luxe-glass-dark flex flex-col justify-between rounded-2xl p-8 transition-all duration-300 hover:border-[#FF1744]/55 hover:shadow-red-glow sm:p-10 lg:col-span-5"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5F5F5]/15 pb-5">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#FF1744]/35 bg-[#0A0A0A] text-[#FF1744]">
                    <Code2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF1744]">
                      Coding Statistics · LeetCode
                    </p>
                    <h3 className="font-serif text-2xl font-semibold text-[#F5F5F5]">
                      @{siteConfig.socials.leetcodeUsername}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => syncNow('leetcode')}
                    disabled={refreshing}
                    aria-label="Refresh LeetCode statistics"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F5F5F5]/20 bg-[#0A0A0A] text-[#F5F5F5]/75 transition-colors hover:border-[#FF1744] hover:text-[#F5F5F5] disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                  </button>
                  <a
                    href={siteConfig.socials.leetcode}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-luxe-primary inline-flex h-9 items-center gap-1.5 rounded-full px-4 font-mono text-[11px] uppercase tracking-[0.16em] transition-all"
                  >
                    <span>Profile</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {/* Stale / Cache Banner if LeetCode endpoint is down while showing cached metrics */}
              {leetcode?.stale && leetcode?.error && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FF1744]/35 bg-[#0A0A0A]/80 px-4 py-2.5 font-mono text-[11px] text-[#F5F5F5]/80">
                  <span className="flex items-center gap-2">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#FF1744]" />
                    <span>Live endpoint unavailable — showing last cached stats.</span>
                  </span>
                  <span className="text-[#F5F5F5]/60">
                    Updated {formatDateTime(leetcode.lastUpdated)}
                  </span>
                </div>
              )}

              {loading && typeof leetcode?.totalSolved !== 'number' ? (
                <div className="py-12 text-center font-mono text-xs uppercase tracking-[0.2em] text-[#F5F5F5]/70">
                  Fetching live LeetCode statistics...
                </div>
              ) : typeof leetcode?.totalSolved !== 'number' ? (
                <div className="my-6 rounded-xl border border-dashed border-[#F5F5F5]/25 bg-[#0A0A0A]/80 p-5 text-sm text-[#F5F5F5]/75">
                  <div className="flex items-center gap-2 font-medium text-[#F5F5F5]">
                    <AlertTriangle className="h-4 w-4 text-[#FF1744]" />
                    <span>Live LeetCode stats temporarily unavailable</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed">
                    Public statistics could not be retrieved right now (
                    {leetcode?.error || 'endpoint unavailable'}). No placeholder numbers are
                    shown—view verified problem history directly on LeetCode.
                  </p>
                  <a
                    href={siteConfig.socials.leetcode}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#FF1744] underline"
                  >
                    <span>Open LeetCode Profile</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : (
                <>
                  {/* Compact Coding Statistic Cards with Subtle Red Highlights */}
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[#F5F5F5]/15 bg-[#0A0A0A]/80 p-4 transition-colors hover:border-[#FF1744]/45">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F5F5F5]/65">
                        Total Solved
                      </p>
                      <p className="mt-1 font-serif text-3xl font-semibold text-[#F5F5F5]">
                        <AnimatedCounter value={leetcode.totalSolved} />
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-[#F5F5F5]/60">
                        {typeof leetcode.totalQuestions === 'number'
                          ? `of ${leetcode.totalQuestions} problems`
                          : 'Verified public total'}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#F5F5F5]/15 bg-[#0A0A0A]/80 p-4 transition-colors hover:border-[#FF1744]/45">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F5F5F5]/65">
                        Current Streak
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 font-serif text-3xl font-semibold text-[#FF1744]">
                        {typeof leetcode.streak === 'number' ? (
                          <>
                            <Flame className="h-5 w-5 shrink-0 text-[#FF1744]" />
                            <AnimatedCounter value={leetcode.streak} suffix="d" />
                          </>
                        ) : (
                          <span className="font-mono text-xs uppercase text-[#F5F5F5]/55">
                            Unavailable
                          </span>
                        )}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-[#F5F5F5]/60">
                        {typeof leetcode.totalActiveDays === 'number'
                          ? `${leetcode.totalActiveDays} active days`
                          : 'Streak data unavailable'}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#F5F5F5]/15 bg-[#0A0A0A]/80 p-4 transition-colors hover:border-[#FF1744]/45">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F5F5F5]/65">
                        Total Submissions
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 font-serif text-2xl font-semibold text-[#F5F5F5]">
                        {typeof leetcode.totalSubmissions === 'number' ? (
                          <>
                            <Layers className="h-4 w-4 shrink-0 text-[#FF1744]" />
                            <AnimatedCounter value={leetcode.totalSubmissions} formatLocale />
                          </>
                        ) : (
                          <span className="font-mono text-xs uppercase text-[#F5F5F5]/55">
                            Unavailable
                          </span>
                        )}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-[#F5F5F5]/60">
                        {typeof leetcode.acceptedSubmissions === 'number'
                          ? `${leetcode.acceptedSubmissions} accepted${
                              typeof leetcode.acceptanceRate === 'number'
                                ? ` · ${leetcode.acceptanceRate}% rate`
                                : ''
                            }`
                          : typeof leetcode.acceptanceRate === 'number'
                          ? `${leetcode.acceptanceRate}% acceptance`
                          : 'Submission details unavailable'}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#F5F5F5]/15 bg-[#0A0A0A]/80 p-4 transition-colors hover:border-[#FF1744]/45">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F5F5F5]/65">
                        Global Rank
                      </p>
                      <p className="mt-1 font-serif text-2xl font-semibold text-[#FF1744]">
                        {typeof leetcode.ranking === 'number' ? (
                          <AnimatedCounter
                            value={leetcode.ranking}
                            prefix="#"
                            formatLocale
                          />
                        ) : (
                          <span className="font-mono text-xs uppercase text-[#F5F5F5]/55">
                            Unavailable
                          </span>
                        )}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-[#F5F5F5]/60">
                        Python · Algorithms
                      </p>
                    </div>
                  </div>

                  {/* Easy / Medium / Hard Breakdown */}
                  <div className="mt-5 space-y-3.5 rounded-xl border border-[#F5F5F5]/15 bg-[#0A0A0A]/80 p-5">
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F5F5F5]/65">
                        Difficulty Breakdown
                      </p>
                      {leetcode.lastUpdated && (
                        <span className="font-mono text-[10px] text-[#F5F5F5]/55">
                          {formatDateTime(leetcode.lastUpdated)}
                        </span>
                      )}
                    </div>

                    {[
                      {
                        label: 'Easy',
                        solved: leetcode.easySolved ?? 0,
                        total: leetcode.totalEasy ?? 1,
                        barClass: 'bg-[#F5F5F5]'
                      },
                      {
                        label: 'Medium',
                        solved: leetcode.mediumSolved ?? 0,
                        total: leetcode.totalMedium ?? 1,
                        barClass: 'bg-[#FF1744]'
                      },
                      {
                        label: 'Hard',
                        solved: leetcode.hardSolved ?? 0,
                        total: leetcode.totalHard ?? 1,
                        barClass: 'bg-[#F5F5F5]/60'
                      }
                    ].map((tier) => {
                      const pct = Math.min(100, Math.round((tier.solved / tier.total) * 100));
                      return (
                        <div key={tier.label}>
                          <div className="mb-1.5 flex items-center justify-between text-xs">
                            <span className="font-medium text-[#F5F5F5]">{tier.label}</span>
                            <span className="font-mono text-[#F5F5F5]/75">
                              <AnimatedCounter value={tier.solved} duration={0.9} /> / {tier.total}
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#191919]">
                            <motion.div
                              initial={reduced ? false : { width: 0 }}
                              whileInView={{
                                width: `${Math.max(pct, tier.solved > 0 ? 4 : 0)}%`
                              }}
                              viewport={{ once: true, amount: 0.3 }}
                              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                              className={`h-full rounded-full ${tier.barClass}`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Recent Submission Activity */}
                  {lcRecentSubmissions.length > 0 ? (
                    <div className="mt-5 rounded-xl border border-[#F5F5F5]/15 bg-[#0A0A0A]/80 p-4">
                      <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F5F5F5]/65">
                        Recent Submission Activity
                      </p>
                      <ul className="space-y-2">
                        {lcRecentSubmissions.map((sub, i) => {
                          const accepted = sub.statusDisplay === 'Accepted';
                          return (
                            <li key={`${sub.titleSlug}-${sub.timestamp}-${i}`}>
                              <a
                                href={`https://leetcode.com/problems/${sub.titleSlug}/`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group flex items-center justify-between gap-2 rounded-lg border border-[#F5F5F5]/10 bg-[#191919]/65 px-3 py-2 text-xs transition-colors hover:border-[#FF1744]/50"
                              >
                                <div className="flex min-w-0 items-center gap-2">
                                  <CheckCircle2
                                    className={`h-3.5 w-3.5 shrink-0 ${
                                      accepted ? 'text-[#F5F5F5]' : 'text-[#FF1744]'
                                    }`}
                                  />
                                  <span className="truncate font-medium text-[#F5F5F5] group-hover:text-[#FF1744]">
                                    {sub.title}
                                  </span>
                                </div>
                                <div className="flex shrink-0 items-center gap-2 font-mono text-[10px]">
                                  <span
                                    className={
                                      accepted ? 'text-[#F5F5F5]/75' : 'text-[#FF1744]'
                                    }
                                  >
                                    {sub.statusDisplay}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-[#F5F5F5]/55">
                                    <Calendar className="h-3 w-3" />
                                    {formatDateShort(sub.timestamp)}
                                  </span>
                                </div>
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ) : null}

                  {/* Compact Submission Activity Days Strip */}
                  {lcCalendarEntries.length > 0 && (
                    <div className="mt-5 rounded-xl border border-[#F5F5F5]/15 bg-[#0A0A0A]/80 p-4">
                      <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F5F5F5]/65">
                        Recent Submission Days
                      </p>
                      <div className="flex items-end gap-1.5">
                        {lcCalendarEntries.map((entry) => {
                          const dateStr = formatDateShort(entry.timestamp);
                          const height = Math.min(34, 8 + Number(entry.count) * 5);
                          return (
                            <div
                              key={entry.timestamp}
                              title={`${dateStr}: ${entry.count} submission(s)`}
                              className="flex-1 rounded-t bg-gradient-to-t from-[#FF1744] to-[#F5F5F5] opacity-85 transition-opacity hover:opacity-100"
                              style={{ height: `${height}px` }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="mt-6 border-t border-[#F5F5F5]/15 pt-4 text-xs text-[#F5F5F5]/70">
              Completed the{' '}
              <span className="font-medium text-[#FF1744]">
                LeetCode 30-Day Python Coding Challenge
              </span>
              .
            </div>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
