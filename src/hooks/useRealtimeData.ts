'use client';

// ============================================================
// useRealtimeData — Supabase Realtime subscription hook
// Falls back to polling when Supabase is not configured
// ============================================================

import { useEffect, useState, useCallback, useRef } from 'react';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client';
import type { RealtimeChannel } from '@supabase/supabase-js';

export type RealtimeTable = 'posts' | 'comments' | 'analytics_snapshots';

interface UseRealtimeOptions<T> {
  table: RealtimeTable;
  filter?: string; // e.g. 'brand_id=eq.xxx'
  initialData: T[];
  pollIntervalMs?: number; // polling fallback interval (default 30s)
  onInsert?: (row: T) => void;
  onUpdate?: (row: T) => void;
  onDelete?: (row: T) => void;
}

export function useRealtimeData<T extends { id: string }>({
  table,
  filter,
  initialData,
  pollIntervalMs = 30000,
  onInsert,
  onUpdate,
  onDelete,
}: UseRealtimeOptions<T>) {
  const [data, setData] = useState<T[]>(initialData);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const channelRef = useRef<RealtimeChannel | null>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  const handleInsert = useCallback((row: T) => {
    setData((prev) => [row, ...prev.filter((r) => r.id !== row.id)]);
    setLastUpdated(new Date());
    onInsert?.(row);
  }, [onInsert]);

  const handleUpdate = useCallback((row: T) => {
    setData((prev) => prev.map((r) => r.id === row.id ? row : r));
    setLastUpdated(new Date());
    onUpdate?.(row);
  }, [onUpdate]);

  const handleDelete = useCallback((row: T) => {
    setData((prev) => prev.filter((r) => r.id !== row.id));
    setLastUpdated(new Date());
    onDelete?.(row);
  }, [onDelete]);

  useEffect(() => {
    const sb = getSupabaseClient();

    if (isSupabaseConfigured && sb) {
      // ── Supabase Realtime subscription ───────────────────────
      const channelName = `${table}${filter ? `-${filter}` : ''}`;
      const channel = sb
        .channel(channelName)
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table, filter },
          (payload) => handleInsert(payload.new as T)
        )
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table, filter },
          (payload) => handleUpdate(payload.new as T)
        )
        .on(
          'postgres_changes',
          { event: 'DELETE', schema: 'public', table, filter },
          (payload) => handleDelete(payload.old as T)
        )
        .subscribe((status) => {
          setIsConnected(status === 'SUBSCRIBED');
        });

      channelRef.current = channel;

      return () => {
        channel.unsubscribe();
        channelRef.current = null;
        setIsConnected(false);
      };
    } else {
      // ── Polling fallback (when Supabase is not configured) ───
      // In demo mode this just updates the "lastUpdated" timestamp
      // In a partially-configured env it would call a REST endpoint
      pollRef.current = setInterval(() => {
        setLastUpdated(new Date());
      }, pollIntervalMs);

      return () => {
        if (pollRef.current) clearInterval(pollRef.current);
      };
    }
  }, [table, filter, pollIntervalMs, handleInsert, handleUpdate, handleDelete]);

  const refresh = useCallback(async () => {
    const sb = getSupabaseClient();
    if (!sb) return;
    const query = sb.from(table).select('*').order('created_at', { ascending: false }).limit(50);
    if (filter) {
      const [col, val] = filter.split('=eq.');
      if (col && val) query.eq(col, val);
    }
    const { data: fresh } = await query;
    if (fresh) setData(fresh as T[]);
    setLastUpdated(new Date());
  }, [table, filter]);

  return { data, setData, isConnected, lastUpdated, refresh };
}

// ─── Specific hooks built on top ────────────────────────────────────────────

import type { DbComment, DbAnalyticsSnapshot } from '@/lib/supabase/client';
import { DEMO_COMMENTS, DEMO_DAILY_METRICS } from '@/lib/demo/seed-data';
import type { Comment, DailyMetric } from '@/lib/types';

export function useRealtimeComments(brandId?: string) {
  const demoComments = DEMO_COMMENTS as unknown as (DbComment & { id: string })[];
  const { data, isConnected, lastUpdated, refresh } = useRealtimeData<DbComment & { id: string }>({
    table: 'comments',
    filter: brandId ? `brand_id=eq.${brandId}` : undefined,
    initialData: isSupabaseConfigured ? [] : demoComments,
    onInsert: (c) => console.log('[Realtime] New comment from', c.author),
  });

  return {
    comments: (isSupabaseConfigured && brandId ? data : DEMO_COMMENTS) as Comment[],
    isConnected,
    lastUpdated,
    refresh,
    isLive: isSupabaseConfigured,
  };
}

export function useRealtimeAnalytics(brandId?: string, platform?: string) {
  const { data, isConnected, lastUpdated, refresh } = useRealtimeData<DbAnalyticsSnapshot & { id: string }>({
    table: 'analytics_snapshots',
    filter: brandId ? `brand_id=eq.${brandId}` : undefined,
    initialData: [],
    pollIntervalMs: 60000, // analytics poll every 60s
  });

  const metrics: DailyMetric[] = isSupabaseConfigured && data.length > 0
    ? data
        .filter((s) => !platform || s.platform === platform)
        .map((s) => ({
          date: s.date,
          reach: s.reach,
          impressions: s.impressions,
          likes: s.likes,
          comments: s.comments,
          shares: s.shares,
          saves: s.saves,
          engagement_rate: s.impressions > 0
            ? ((s.likes + s.comments + s.shares + s.saves) / s.impressions) * 100
            : 0,
        }))
    : DEMO_DAILY_METRICS;

  return { metrics, isConnected, lastUpdated, refresh, isLive: isSupabaseConfigured };
}

// ─── Analytics Sync API caller ───────────────────────────────────────────────

export async function syncPlatformAnalytics(brandId: string): Promise<void> {
  await fetch('/api/sync/analytics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ brandId }),
  });
}
