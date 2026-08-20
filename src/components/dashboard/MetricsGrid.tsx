'use client';

import { TrendingUp, TrendingDown, Users, Eye, Heart, MessageCircle, Share2, Bookmark, MousePointerClick, Percent } from 'lucide-react';
import { DEMO_METRICS, DEMO_METRICS_PREV } from '@/lib/demo/seed-data';
import { formatNumber, formatPercent } from '@/lib/utils';
import { cn } from '@/lib/utils';

function delta(current: number, prev: number): number {
  return ((current - prev) / prev) * 100;
}

const metrics = [
  { label: 'Followers', icon: Users, value: formatNumber(DEMO_METRICS.followers), change: delta(DEMO_METRICS.followers, DEMO_METRICS_PREV.followers), color: 'var(--brand-500)' },
  { label: 'Reach', icon: Eye, value: formatNumber(DEMO_METRICS.reach), change: delta(DEMO_METRICS.reach, DEMO_METRICS_PREV.reach), color: 'var(--accent-violet)' },
  { label: 'Engagement Rate', icon: Percent, value: formatPercent(DEMO_METRICS.engagement_rate), change: delta(DEMO_METRICS.engagement_rate, DEMO_METRICS_PREV.engagement_rate), color: 'var(--accent-cyan)' },
  { label: 'Likes', icon: Heart, value: formatNumber(DEMO_METRICS.likes), change: delta(DEMO_METRICS.likes, DEMO_METRICS_PREV.likes), color: 'var(--accent-pink)' },
  { label: 'Comments', icon: MessageCircle, value: formatNumber(DEMO_METRICS.comments), change: delta(DEMO_METRICS.comments, DEMO_METRICS_PREV.comments), color: 'var(--accent-amber)' },
  { label: 'Shares', icon: Share2, value: formatNumber(DEMO_METRICS.shares), change: delta(DEMO_METRICS.shares, DEMO_METRICS_PREV.shares), color: 'var(--green)' },
  { label: 'Saves', icon: Bookmark, value: formatNumber(DEMO_METRICS.saves), change: delta(DEMO_METRICS.saves, DEMO_METRICS_PREV.saves), color: 'var(--blue)' },
  { label: 'Link Clicks', icon: MousePointerClick, value: formatNumber(DEMO_METRICS.clicks), change: delta(DEMO_METRICS.clicks, DEMO_METRICS_PREV.clicks), color: '#f97316' },
];

export function MetricsGrid() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
      {metrics.map((metric) => {
        const Icon = metric.icon;
        const isPositive = metric.change >= 0;
        const TrendIcon = isPositive ? TrendingUp : TrendingDown;
        return (
          <div key={metric.label} className="metric-card">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8,
                background: 'var(--surface-2)', border: '1px solid var(--border-default)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon size={14} style={{ color: metric.color }} />
              </div>
              <span className={cn('badge', isPositive ? 'badge-success' : 'badge-error')} 
                    style={{ 
                      fontSize: 10,
                      boxShadow: isPositive ? '0 0 12px rgba(16, 185, 129, 0.25)' : 'none'
                    }}>
                <TrendIcon size={10} />
                {Math.abs(metric.change).toFixed(1)}%
              </span>
            </div>
            <div className="metric-value">{metric.value}</div>
            <div className="stat-label">{metric.label}</div>
          </div>
        );
      })}
    </div>
  );
}
