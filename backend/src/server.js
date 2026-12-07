import app from './app.js';
import { env } from './config/env.js';
import { portfolioRepository } from './database/portfolioRepository.js';
import { startLocalScheduler, stopLocalScheduler } from './jobs/scheduler.js';
import { runSynchronization } from './services/syncOrchestrator.js';

const server = app.listen(env.port, () => {
  const dbMode = portfolioRepository.getMode();
  console.log(
    `[backend] Express server listening on http://127.0.0.1:${env.port} | DB: ${dbMode.mode}`
  );

  // Warm initial database sync asynchronously on startup so endpoints respond rapidly
  runSynchronization({ target: 'all' })
    .then((outcome) => {
      console.log(
        `[backend] Initial sync complete | GitHub: ${outcome.results.github?.ok ? 'ok' : 'fallback'} | LeetCode: ${outcome.results.leetcode?.ok ? 'ok' : 'fallback'} | LinkedIn: ${outcome.results.linkedin?.mode || 'fallback'}`
      );
    })
    .catch((err) => {
      console.error('[backend] Startup background sync error:', err);
    });

  startLocalScheduler();
});

function shutdown() {
  stopLocalScheduler();
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

