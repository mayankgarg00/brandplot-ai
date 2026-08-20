'use client';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { DEMO_DAILY_METRICS } from '@/lib/demo/seed-data';

const data = DEMO_DAILY_METRICS.map((d) => ({
  date: d.date.slice(5), // MM-DD
  Reach: d.reach,
  Likes: d.likes,
  Saves: d.saves,
}));

interface TooltipEntry { name: string; value: number; color: string; }
interface ChartTooltipProps { active?: boolean; payload?: TooltipEntry[]; label?: string; }
const CustomTooltip = ({ active, payload, label }: ChartTooltipProps) => {
  if (!active || !payload) return null;
  return (
    <div
      style={{
        background: 'rgba(28,28,40,0.85)',
        backdropFilter: 'blur(12px)',
        border: '1px solid var(--border-default)',
        borderRadius: 'var(--r-md)',
        padding: '10px 14px',
        fontSize: 12,
        boxShadow: 'var(--shadow-md)',
      }}
    >
      <div style={{ color: 'var(--text-3)', marginBottom: 8, fontWeight: 600, letterSpacing: '0.04em' }}>{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ color: p.color, fontWeight: 700, marginBottom: 2 }}>
          {p.name}: {p.value.toLocaleString()}
        </div>
      ))}
    </div>
  );
};

export function EngagementChart() {
  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h3 style={{ fontSize: 14, fontWeight: 700, margin: 0, color: 'var(--text-1)' }}>
            Engagement Over Time
          </h3>
          <p style={{ fontSize: 12, color: 'var(--text-3)', margin: 0, marginTop: 4 }}>
            Last 30 days · Demo data
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          {['Reach', 'Likes', 'Saves'].map((label, i) => {
            const colors = ['var(--brand-500)', 'var(--accent-pink)', 'var(--accent-cyan)'];
            return (
              <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-2)', fontWeight: 600 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: colors[i], display: 'inline-block' }} />
                {label}
              </span>
            );
          })}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="gradReach" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--brand-500)" stopOpacity={0.5} />
              <stop offset="95%" stopColor="var(--brand-500)" stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id="gradLikes" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--accent-pink)" stopOpacity={0.5} />
              <stop offset="95%" stopColor="var(--accent-pink)" stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id="gradSaves" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--accent-cyan)" stopOpacity={0.5} />
              <stop offset="95%" stopColor="var(--accent-cyan)" stopOpacity={0.0} />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 10, fill: 'var(--text-3)', fontWeight: 500 }}
            tickLine={false}
            axisLine={false}
            interval={4}
            dy={10}
          />
          <YAxis
            tick={{ fontSize: 10, fill: 'var(--text-3)', fontWeight: 500 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v}
            dx={-10}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--border-strong)', strokeWidth: 1, strokeDasharray: '4 4' }} />
          <Area type="monotone" dataKey="Reach" stroke="var(--brand-500)" strokeWidth={2.5} fill="url(#gradReach)" dot={false} activeDot={{ r: 5, fill: 'var(--brand-500)', strokeWidth: 0, style: { filter: 'url(#glow)' } }} style={{ filter: 'url(#glow)' }} />
          <Area type="monotone" dataKey="Likes" stroke="var(--accent-pink)" strokeWidth={2.5} fill="url(#gradLikes)" dot={false} activeDot={{ r: 5, fill: 'var(--accent-pink)', strokeWidth: 0, style: { filter: 'url(#glow)' } }} style={{ filter: 'url(#glow)' }} />
          <Area type="monotone" dataKey="Saves" stroke="var(--accent-cyan)" strokeWidth={2.5} fill="url(#gradSaves)" dot={false} activeDot={{ r: 5, fill: 'var(--accent-cyan)', strokeWidth: 0, style: { filter: 'url(#glow)' } }} style={{ filter: 'url(#glow)' }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
