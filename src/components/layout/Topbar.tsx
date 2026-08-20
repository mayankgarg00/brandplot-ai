'use client';

import { ReactNode } from 'react';
import { Bell, Sparkles, Zap, Menu } from 'lucide-react';
import { DemoTourButton } from '@/components/demo/DemoTour';
import Link from 'next/link';

interface TopbarProps {
  title?: string;
  description?: string;
  actions?: ReactNode;
  onMenuClick?: () => void;
}

export function Topbar({ title, description, actions, onMenuClick }: TopbarProps) {
  return (
    <header className="topbar">
      {/* ── Left: breadcrumb + title ────────────────────────── */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
        <button 
          className="mobile-menu-btn" 
          onClick={onMenuClick}
          style={{ background: 'none', border: 'none', color: 'var(--text-1)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <Menu size={20} />
        </button>
        {title && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1 className="topbar-title">{title}</h1>
            {description && (
              <>
                <div className="topbar-sep" />
                <p className="topbar-desc" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {description}
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* ── Right: actions + status ─────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        {actions && <div style={{ display: 'flex', gap: 6 }}>{actions}</div>}

        {/* Demo tour button */}
        <DemoTourButton />

        {/* AI status pill */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 5,
          padding: '4px 10px',
          background: 'rgba(16,185,129,0.07)',
          border: '1px solid rgba(16,185,129,0.18)',
          borderRadius: 'var(--r-full)',
          fontSize: 11, fontWeight: 700, color: 'var(--green)',
          letterSpacing: '0.04em',
        }}>
          <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--green)', animation: 'pulse 2s infinite' }} />
          AI LIVE
        </div>

        {/* Demo badge */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 5,
          padding: '4px 10px',
          background: 'var(--brand-subtle)',
          border: '1px solid rgba(99,102,241,0.2)',
          borderRadius: 'var(--r-full)',
          fontSize: 11, fontWeight: 700, color: 'var(--brand-400)',
          letterSpacing: '0.04em',
        }}>
          <Sparkles size={10} />
          DEMO
        </div>

        {/* Notifications */}
        <button style={{
          width: 32, height: 32,
          borderRadius: 'var(--r-md)',
          background: 'var(--surface-1)',
          border: '1px solid var(--border-default)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
          position: 'relative',
          color: 'var(--text-3)',
          transition: 'all var(--t-fast)',
        }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-strong)';
            (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-2)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-default)';
            (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-3)';
          }}
        >
          <Bell size={14} />
          <span style={{
            position: 'absolute', top: 7, right: 7,
            width: 5, height: 5,
            background: 'var(--brand-500)',
            borderRadius: '50%',
            border: '1px solid var(--bg-base)',
          }} />
        </button>

        {/* Agent shortcut */}
        <Link href="/agent" style={{
          width: 32, height: 32,
          borderRadius: 'var(--r-md)',
          background: 'rgba(99,102,241,0.1)',
          border: '1px solid rgba(99,102,241,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
          color: 'var(--brand-400)',
          transition: 'all var(--t-fast)',
          textDecoration: 'none',
        }}>
          <Zap size={14} />
        </Link>

        {/* Avatar */}
        <div style={{
          width: 30, height: 30, borderRadius: '50%',
          background: 'var(--grad-brand)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 12, fontWeight: 800, color: 'white',
          cursor: 'pointer',
          boxShadow: '0 0 0 2px var(--bg-base), 0 0 0 3px rgba(99,102,241,0.3)',
          flexShrink: 0,
        }}>
          N
        </div>
      </div>
    </header>
  );
}
