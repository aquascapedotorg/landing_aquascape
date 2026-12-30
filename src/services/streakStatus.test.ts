import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

type Page = { data: unknown[] | null; error: { message: string } | null };
let respond: (page: Page) => void;

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => {
    const pending = new Promise<Page>((resolve) => (respond = resolve));
    const query = { select: () => query, order: () => query, range: () => pending };
    const channel = { on: () => channel, subscribe: () => channel };
    return { from: () => query, channel: () => channel, rpc: async () => ({ error: null }) };
  },
}));
vi.mock('./supabaseFishService', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./supabaseFishService')>()),
  isSupabaseModeActive: () => true,
  getFishDataSourceConfig: () => ({ supabaseUrl: 'https://example.test', supabaseAnonKey: 'test' }),
}));

import { initStreakService, getLeaderboardStatus, __resetStreakServiceForTest } from './streakService';
import { aquascapeEvents } from '../components/aquascapeEvents';

describe('getLeaderboardStatus', () => {
  beforeEach(() => {
    __resetStreakServiceForTest();
    vi.stubGlobal('fetch', async () => ({ ok: false }));
  });
  afterEach(() => {
    __resetStreakServiceForTest();
    vi.unstubAllGlobals();
  });

  // Resolves on the next leaderboard notification, which is what the panel re-renders on.
  const nextUpdate = () =>
    new Promise<void>((resolve) => {
      const off = aquascapeEvents.onStreakUpdated(() => {
        off();
        resolve();
      });
    });

  it('is ready when the streak feature is off, so the panel never waits forever', () => {
    expect(getLeaderboardStatus()).toBe('ready');
  });

  it('is loading until the first data arrives, then ready', async () => {
    initStreakService();
    expect(getLeaderboardStatus()).toBe('loading');
    const updated = nextUpdate();
    respond({ data: [], error: null });
    await updated;
    expect(getLeaderboardStatus()).toBe('ready');
  });

  it('is error, and tells the panel, when the first load fails', async () => {
    initStreakService();
    const updated = nextUpdate();
    respond({ data: null, error: { message: 'boom' } });
    await updated;
    expect(getLeaderboardStatus()).toBe('error');
  });
});
