import cron from 'node-cron';
import { env } from '../config/env.js';
import { runSynchronization } from '../services/syncOrchestrator.js';

let activeTask = null;
let lastSchedulerRunAt = null;
let schedulerRunning = false;

export function getSchedulerInfo() {
  return {
    mode: env.isServerless ? 'production-vercel-cron' : 'local-node-cron',
    active: Boolean(activeTask),
    schedule: env.isServerless ? '0 2 * * *' : env.syncCronSchedule,
    lastRunAt: lastSchedulerRunAt
  };
}

/**
 * Starts the background cron scheduler during persistent local/VM Node server runs.
 * Automatically skipped in serverless runtimes (Vercel uses vercel.json -> /api/cron/sync).
 */
export function startLocalScheduler() {
  if (env.isServerless || env.nodeEnv === 'test') {
    return null;
  }

  if (activeTask) return activeTask;

  const schedule = cron.validate(env.syncCronSchedule) ? env.syncCronSchedule : '*/30 * * * *';

  activeTask = cron.schedule(schedule, async () => {
    if (schedulerRunning) return;
    schedulerRunning = true;
    try {
      await runSynchronization({ target: 'all' });
      lastSchedulerRunAt = new Date().toISOString();
    } catch (err) {
      console.error('[scheduler] Periodic sync failed:', err);
    } finally {
      schedulerRunning = false;
    }
  });

  return activeTask;
}

export function stopLocalScheduler() {
  if (activeTask) {
    activeTask.stop();
    activeTask = null;
  }
}

