import { useCallback, useEffect, useState } from 'react';
import {
  CACHE_TTL_MS,
  fetchStaticSnapshot,
  readCachedSync,
  syncPortfolioData
} from '../services/portfolioSyncService';

// Module-level listener set so multiple sections sharing this hook stay synchronized
let sharedState = {
  data: null,
  loading: true,
  refreshing: false,
  error: null
};
const listeners = new Set();
let bootStarted = false;
let listenersBound = false;

function broadcast(patch) {
  sharedState = { ...sharedState, ...patch };
  for (const listener of listeners) {
    listener(sharedState);
  }
}

async function runSync({ force = false, target = 'all' } = {}) {
  broadcast({ refreshing: true, error: null });
  try {
    const result = await syncPortfolioData({ force, target });
    broadcast({
      data: result,
      loading: false,
      refreshing: false,
      error: null
    });
    return result;
  } catch (err) {
    broadcast({
      loading: false,
      refreshing: false,
      error: err instanceof Error ? err.message : 'Synchronization failed.'
    });
    return null;
  }
}

/**
 * Shared React hook backed by centralized cache + background polling + tab focus sync.
 * Prevents duplicate API calls across ProfilesSection and LinkedInUpdatesSection.
 */
export function usePortfolioSync() {
  const [state, setState] = useState(sharedState);

  useEffect(() => {
    listeners.add(setState);
    setState(sharedState);

    if (!bootStarted) {
      bootStarted = true;
      (async () => {
        const cached = readCachedSync();
        if (cached) {
          broadcast({ data: cached, loading: false });
        } else {
          const staticSnap = await fetchStaticSnapshot();
          if (staticSnap) {
            broadcast({ data: staticSnap, loading: false });
          }
        }
        await runSync({ force: false, target: 'all' });
      })();
    }

    if (!listenersBound && typeof window !== 'undefined') {
      listenersBound = true;
      window.setInterval(() => {
        if (!document.hidden) {
          runSync({ force: false, target: 'all' });
        }
      }, CACHE_TTL_MS);

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          runSync({ force: false, target: 'all' });
        }
      });
    }

    return () => {
      listeners.delete(setState);
    };
  }, []);

  const syncNow = useCallback((target = 'all') => runSync({ force: true, target }), []);

  return {
    ...state,
    syncNow
  };
}
