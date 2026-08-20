'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Brain, Megaphone, BarChart3, TrendingUp, Link2 } from 'lucide-react';
import { ConnectPlatformsModal } from './ConnectPlatformsModal';

type ActionItem = {
  label: string;
  icon: React.ElementType;
  color: string;
  href?: string;
  onClick?: () => void;
};

const actions: ActionItem[] = [
  { label: 'Connect Platforms', icon: Link2, color: 'var(--brand-400)', onClick: () => {} },
  { label: 'Configure Brand Brain', icon: Brain, href: '/brand-brain', color: 'var(--accent-pink)' },
  { label: 'New Campaign', icon: Megaphone, href: '/campaigns', color: 'var(--accent-violet)' },
  { label: 'View Analytics', icon: BarChart3, href: '/analytics', color: 'var(--accent-cyan)' },
];

export function QuickActions() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Bind the onClick handler
  actions[0].onClick = () => setIsModalOpen(true);

  return (
    <div className="card" style={{ padding: 20 }}>
      <h3 style={{ fontSize: 14, fontWeight: 700, margin: '0 0 16px 0', color: 'var(--text-1)' }}>
        Quick Actions
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {actions.map((action) => {
          const Icon = action.icon;
          const commonProps = {
            style: {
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
              cursor: 'pointer',
              width: '100%',
              textAlign: 'left' as const,
            },
            onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
              e.currentTarget.style.borderColor = action.color;
              e.currentTarget.style.color = 'var(--text-1)';
              e.currentTarget.style.background = `color-mix(in srgb, ${action.color} 8%, transparent)`;
            },
            onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
              e.currentTarget.style.borderColor = 'var(--border-subtle)';
              e.currentTarget.style.color = 'var(--text-2)';
              e.currentTarget.style.background = 'var(--surface-2)';
            }
          };

          return action.href ? (
            <Link key={action.label} href={action.href} {...commonProps}>
              <Icon size={15} style={{ color: action.color }} />
              {action.label}
            </Link>
          ) : (
            <button key={action.label} onClick={action.onClick} {...commonProps}>
              <Icon size={15} style={{ color: action.color }} />
              {action.label}
            </button>
          );
        })}
      </div>
      <ConnectPlatformsModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
