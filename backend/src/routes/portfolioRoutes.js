import { Router } from 'express';
import {
  getGitHubRepositories,
  getHealth,
  getLeetCodeStatistics,
  getLinkedInUpdates,
  getSyncStatus,
  refreshSync,
  runCronSync
} from '../controllers/portfolioController.js';
import { requireCronAuth, requireSyncSecret } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

const router = Router();

router.get('/health', asyncHandler(getHealth));

// Integration read endpoints
router.get('/github/repositories', asyncHandler(getGitHubRepositories));
router.get('/leetcode/statistics', asyncHandler(getLeetCodeStatistics));
router.get('/linkedin/updates', asyncHandler(getLinkedInUpdates));
router.get('/sync/status', asyncHandler(getSyncStatus));

// Protected manual & production-cron sync triggers
router.post('/sync/refresh', requireSyncSecret, asyncHandler(refreshSync));
router.get('/cron/sync', requireCronAuth, asyncHandler(runCronSync));

export default router;

