'use client';

import { DashboardShell } from '@/components/layout/DashboardShell';
import {
  DEMO_METRICS,
  DEMO_METRICS_PREV,
  DEMO_DAILY_METRICS,
} from '@/lib/demo/seed-data';
import { formatNumber, formatPercent } from '@/lib/utils';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts';
import { TrendingUp, TrendingDown, Lightbulb } from 'lucide-react';

function delta(a: number, b: number) {
  return ((a - b) / b) * 100;
}

const insights = [
  {
    type: 'opportunity' as const,
    title: 'Educational Reels Outperforming',
    description: 'Educational Reels are producing 2.1× the reach of static promotional posts',
    change: 110,
    recommendation: 'Increase Educational Reel frequency from 2× to 4× per week',
  },
  {
    type: 'achievement' as const,
    title: 'Engagement Rate +32%',
    description: 'Your engagement rate grew from 4.9% to 6.5% — well above the 2.5% industry average',
    change: 32,
    recommendation: 'Maintain current educational content mix',
  },
  {
    type: 'opportunity' as const,
    title: 'Peak Hours Opportunity',
    description: '7am and 7pm posts achieving 1.4× average engagement vs. midday posts',
    change: 40,
    recommendation: 'Shift scheduling to prioritize 7am and 7pm slots',
  },
  {
    type: 'warning' as const,
    title: 'Static Images Underperforming',
    description: 'Static promotional images achieving 2.8% engagement — 57% below your average',
    change: -57,
    recommendation: 'Replace static images with short-form video or carousel format',
  },
];

const contentMixData = [
  { type: 'Reels', engagement: 8.2, reach: 21400, saves: 842 },
  { type: 'Carousels', engagement: 7.1, reach: 14800, saves: 1240 },
  { type: 'Stories', engagement: 4.8, reach: 8200, saves: 120 },
  { type: 'Images', engagement: 2.8, reach: 6400, saves: 180 },
  { type: 'Articles', engagement: 6.4, reach: 12100, saves: 560 },
  { type: 'Threads', engagement: 5.9, reach: 9800, saves: 310 },
];

const radarData = [
  { metric: 'Reach', value: 85 },
  { metric: 'Engagement', value: 78 },
  { metric: 'Saves', value: 92 },
  { metric: 'Clicks', value: 68 },
  { metric: 'Shares', value: 74 },
  { metric: 'Comments', value: 81 },
];

interface TooltipPayloadItem { name: string; value: number | string; color?: string; }
interface TooltipProps { active?: boolean; payload?: TooltipPayloadItem[]; label?: string; }
const TooltipContent = ({ active, payload, label }: TooltipProps) => {
  if (!active || !payload) return null;
  return (
    <div style={{ background: 'var(--surface-elevated)', border: '1px solid var(--surface-border)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', fontSize: '0.8rem' }}>
      <div style={{ color: 'var(--text-muted)', marginBottom: 6 }}>{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ color: p.color || 'var(--text-primary)', fontWeight: 600 }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString() : p.value}
        </div>
      ))}
    </div>
  );
};

export default function AnalyticsPage() {
  const metrics = [
    { label: 'Reach', curr: DEMO_METRICS.reach, prev: DEMO_METRICS_PREV.reach },
    { label: 'Impressions', curr: DEMO_METRICS.impressions, prev: DEMO_METRICS_PREV.impressions },
    { label: 'Engagement Rate', curr: DEMO_METRICS.engagement_rate, prev: DEMO_METRICS_PREV.engagement_rate, isPercent: true },
    { label: 'Saves', curr: DEMO_METRICS.saves, prev: DEMO_METRICS_PREV.saves },
    { label: 'New Followers', curr: DEMO_METRICS.followers - DEMO_METRICS_PREV.followers, prev: 0, noCompare: true },
    { label: 'Link Clicks', curr: DEMO_METRICS.clicks, prev: DEMO_METRICS_PREV.clicks },
  ];

  return (
    <DashboardShell
      title="Analytics"
      description="30-day performance · Demo data"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>

        {/* Metrics Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
          {metrics.map((m) => {
            const d = m.noCompare ? 0 : delta(m.curr, m.prev);
            const isPos = d >= 0;
            return (
              <div key={m.label} className="metric-card">
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 8, letterSpacing: '0.04em' }}>
                  {m.label.toUpperCase()}
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
                  {m.isPercent ? formatPercent(m.curr) : formatNumber(m.curr)}
                </div>
                {!m.noCompare && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 6, fontSize: '0.75rem', color: isPos ? 'var(--color-success)' : 'var(--color-error)', fontWeight: 700 }}>
                    {isPos ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {Math.abs(d).toFixed(1)}% vs last period
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Charts Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
          {/* Area Chart */}
          <div className="card">
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 1.25rem 0', color: 'var(--text-primary)' }}>
              30-Day Reach & Engagement
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={DEMO_DAILY_METRICS.map(d => ({ date: d.date.slice(5), reach: d.reach, er: d.engagement_rate }))}>
                <defs>
                  <linearGradient id="aGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} interval={4} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}K` : v} />
                <Tooltip content={<TooltipContent />} />
                <Area type="monotone" dataKey="reach" stroke="#6366f1" strokeWidth={2} fill="url(#aGrad)" dot={false} name="Reach" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Radar */}
          <div className="card">
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 1.25rem 0', color: 'var(--text-primary)' }}>
              Performance Radar
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <PolarRadiusAxis tick={false} axisLine={false} domain={[0, 100]} />
                <Radar name="Performance" dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Content Type Performance */}
        <div className="card">
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 1.25rem 0', color: 'var(--text-primary)' }}>
            Content Type Performance
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={contentMixData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="type" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
              <Tooltip content={<TooltipContent />} />
              <Bar dataKey="engagement" name="Eng. Rate %" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="saves" name="Saves" fill="#22d3ee" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* AI Insights */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Lightbulb size={16} color="var(--color-warning)" />
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
              AI Insights
            </h3>
            <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem', borderRadius: '999px', background: 'var(--color-warning-bg)', color: 'var(--color-warning)', fontWeight: 700 }}>
              DEMO DATA
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
            {insights.map((insight, i) => (
              <div
                key={i}
                className="card"
                style={{
                  borderLeft: `3px solid ${
                    insight.type === 'opportunity'
                      ? 'var(--color-success)'
                      : insight.type === 'achievement'
                      ? 'var(--brand-primary)'
                      : 'var(--color-warning)'
                  }`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.625rem' }}>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                    {insight.title}
                  </h4>
                  <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    color: insight.change >= 0 ? 'var(--color-success)' : 'var(--color-error)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 3,
                  }}>
                    {insight.change >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                    {Math.abs(insight.change)}%
                  </span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5, marginBottom: '0.75rem' }}>
                  {insight.description}
                </p>
                <div style={{ padding: '0.5rem 0.625rem', background: 'rgba(99,102,241,0.06)', borderRadius: 'var(--radius-sm)', fontSize: '0.775rem', color: 'var(--text-brand)', fontWeight: 500 }}>
                  → {insight.recommendation}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
