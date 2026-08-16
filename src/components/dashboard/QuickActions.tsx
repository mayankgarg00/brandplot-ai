'use client';

import Link from 'next/link';
import { Brain, Megaphone, BarChart3, TrendingUp } from 'lucide-react';

const actions = [
  { label: 'Configure Brand Brain', icon: Brain, href: '/brand-brain', color: 'var(--brand-400)' },
  { label: 'New Campaign', icon: Megaphone, href: '/campaigns', color: 'var(--accent-violet)' },
  { label: 'View Analytics', icon: BarChart3, href: '/analytics', color: 'var(--accent-cyan)' },
  { label: 'Learning Insights', icon: TrendingUp, href: '/learning', color: 'var(--green)' },
];

export function QuickActions() {
  return (
    <div className="card" style={{ padding: 20 }}>
      <h3 style={{ fontSize: 14, fontWeight: 700, margin: '0 0 16px 0', color: 'var(--text-1)' }}>
        Quick Actions
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 14px',
                background: 'var(--surface-2)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--r-md)',
                textDecoration: 'none',
                color: 'var(--text-2)',
                fontSize: 13,
                fontWeight: 600,
                transition: 'all var(--t-fast)',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = action.color;
                (e.currentTarget as HTMLElement).style.color = 'var(--text-1)';
                (e.currentTarget as HTMLElement).style.background = `color-mix(in srgb, ${action.color} 8%, transparent)`;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-subtle)';
                (e.currentTarget as HTMLElement).style.color = 'var(--text-2)';
                (e.currentTarget as HTMLElement).style.background = 'var(--surface-2)';
              }}
            >
              <Icon size={15} style={{ color: action.color }} />
              {action.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
