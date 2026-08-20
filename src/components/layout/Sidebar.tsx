'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, Brain, Megaphone, CalendarDays,
  MessageCircle, BarChart3, Zap, TrendingUp,
  Settings, Play, Sparkles,
} from 'lucide-react';

const navItems = [
  { label: 'Dashboard',       href: '/dashboard',   icon: LayoutDashboard },
  { label: 'Agent Center',    href: '/agent',       icon: Zap,            badge: 'LIVE' },
  { label: 'Brand Brain',     href: '/brand-brain', icon: Brain },
  { label: 'Campaigns',       href: '/campaigns',   icon: Megaphone },
  { label: 'Calendar',        href: '/calendar',    icon: CalendarDays },
  { label: 'Engagement',      href: '/engagement',  icon: MessageCircle,  badge: '3' },
  { label: 'Analytics',       href: '/analytics',   icon: BarChart3 },
  { label: 'Learning',        href: '/learning',    icon: TrendingUp },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className={cn("sidebar", isOpen && "open")}>
      {/* ── Logo ──────────────────────────────────────────────── */}
      <Link href="/dashboard" style={{ textDecoration: 'none' }} onClick={onClose}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <Sparkles size={15} color="white" />
          </div>
          <div>
            <div className="sidebar-logo-text">BrandPilot</div>
            <div style={{ fontSize: 10, color: 'var(--brand-400)', fontWeight: 700, letterSpacing: '0.08em', marginTop: 1 }}>AI PLATFORM</div>
          </div>
        </div>
      </Link>

      {/* ── Active Brand Chip ─────────────────────────────────── */}
      <div style={{ padding: '8px 12px 4px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 10px',
          background: 'rgba(99,102,241,0.06)',
          border: '1px solid rgba(99,102,241,0.15)',
          borderRadius: 'var(--r-md)',
        }}>
          <div style={{
            width: 26, height: 26, borderRadius: 8,
            background: 'var(--grad-brand)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 800, color: '#fff', flexShrink: 0,
            boxShadow: '0 2px 6px rgba(99,102,241,0.4)',
          }}>N</div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-1)', lineHeight: 1.2 }}>NovaFit</div>
            <div style={{ fontSize: 10.5, color: 'var(--text-3)', marginTop: 1 }}>Fitness · Demo</div>
          </div>
          <div style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', boxShadow: '0 0 6px rgba(16,185,129,0.6)', flexShrink: 0 }} />
        </div>
      </div>

      {/* ── Navigation ───────────────────────────────────────── */}
      <nav className="sidebar-nav" style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column' }}>
        <div className="sidebar-section-label">Workspace</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link key={item.href} href={item.href} onClick={onClose} className={cn('sidebar-item', isActive && 'active')}>
              <Icon size={15} className="sidebar-icon" style={{ opacity: isActive ? 1 : 0.55 }} />
              <span style={{ flex: 1, fontSize: 13.5 }}>{item.label}</span>
              {item.badge && (
                <span className="sidebar-badge" style={{
                  background: item.badge === 'LIVE'
                    ? 'rgba(16,185,129,0.15)'
                    : 'rgba(99,102,241,0.15)',
                  color: item.badge === 'LIVE' ? 'var(--green)' : 'var(--brand-400)',
                  border: `1px solid ${item.badge === 'LIVE' ? 'rgba(16,185,129,0.25)' : 'rgba(99,102,241,0.25)'}`,
                }}>
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* ── Bottom ───────────────────────────────────────────── */}
      <div className="sidebar-bottom">
        <Link href="/demo" onClick={onClose} className="sidebar-watch-demo">
          <Play size={13} style={{ fill: 'currentColor', flexShrink: 0 }} />
          <span style={{ flex: 1 }}>Watch Demo</span>
          <span style={{ fontSize: 9, fontWeight: 800, padding: '1px 5px', borderRadius: 999, background: 'rgba(99,102,241,0.3)', letterSpacing: '0.06em', color: 'var(--brand-400)' }}>NEW</span>
        </Link>
        <Link href="/settings" onClick={onClose} className={cn('sidebar-item', pathname === '/settings' && 'active')}>
          <Settings size={15} className="sidebar-icon" style={{ opacity: pathname === '/settings' ? 1 : 0.5 }} />
          <span style={{ fontSize: 13.5 }}>Settings</span>
        </Link>

        {/* Demo Mode indicator */}
        <div style={{ marginTop: 10, padding: '8px 10px', borderRadius: 'var(--r-md)', background: 'var(--bg-subtle)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--brand-400)', animation: 'pulse 2s infinite' }} />
            <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-3)', letterSpacing: '0.05em' }}>DEMO MODE</span>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-4)', marginTop: 3, lineHeight: 1.4 }}>NovaFit seed data · No credentials needed</div>
        </div>
      </div>
    </aside>
  );
}
