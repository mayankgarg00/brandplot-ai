'use client';

import { DashboardShell } from '@/components/layout/DashboardShell';
import { DEMO_CAMPAIGNS } from '@/lib/demo/seed-data';
import { DEMO_POSTS } from '@/lib/demo/seed-data';
import Link from 'next/link';
import { Zap } from 'lucide-react';
import type { CampaignStatus } from '@/lib/types';
import { formatDate } from '@/lib/utils';

const statusColors: Record<CampaignStatus, { bg: string; color: string }> = {
  draft: { bg: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' },
  strategy: { bg: 'var(--color-info-bg)', color: 'var(--color-info)' },
  content: { bg: 'var(--color-info-bg)', color: 'var(--color-info)' },
  scheduled: { bg: 'var(--color-warning-bg)', color: 'var(--color-warning)' },
  active: { bg: 'var(--color-success-bg)', color: 'var(--color-success)' },
  completed: { bg: 'rgba(99,102,241,0.1)', color: 'var(--text-brand)' },
  paused: { bg: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' },
};

export default function CampaignsPage() {
  return (
    <DashboardShell
      title="Campaigns"
      description="Manage and monitor all your AI-powered campaigns"
      actions={
        <Link href="/agent" className="btn-primary" style={{ textDecoration: 'none' }}>
          <Zap size={14} />
          New AI Campaign
        </Link>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {DEMO_CAMPAIGNS.map((campaign) => {
          const status = statusColors[campaign.status];
          const posts = DEMO_POSTS.filter((p) => p.campaign_id === campaign.id);
          const avgScore = posts.length
            ? Math.round(posts.reduce((s, p) => s + p.score.overall, 0) / posts.length)
            : null;

          return (
            <div key={campaign.id} className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', gap: '0.625rem', alignItems: 'center', marginBottom: '0.375rem' }}>
                    <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                      {campaign.name}
                    </h2>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '0.2rem 0.6rem', borderRadius: '999px', background: status.bg, color: status.color, textTransform: 'capitalize' }}>
                      {campaign.status}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
                    {campaign.goal}
                  </p>
                </div>
                <Link href="/agent" style={{ textDecoration: 'none' }}>
                  <button className="btn-ghost" style={{ fontSize: '0.8rem', padding: '0.4rem 0.875rem' }}>
                    View Details
                  </button>
                </Link>
              </div>

              <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>PLATFORMS</div>
                  <div style={{ display: 'flex', gap: '0.375rem' }}>
                    {campaign.platforms.map((p) => (
                      <span key={p} className={`platform-chip ${p}`}>{p}</span>
                    ))}
                  </div>
                </div>
                {campaign.start_date && (
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>DATES</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {formatDate(campaign.start_date)} → {campaign.end_date ? formatDate(campaign.end_date) : 'Ongoing'}
                    </div>
                  </div>
                )}
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>POSTS</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{posts.length} generated</div>
                </div>
                {avgScore && (
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>AVG SCORE</div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: avgScore >= 90 ? 'var(--color-success)' : 'var(--brand-primary)' }}>
                      {avgScore}/100
                    </div>
                  </div>
                )}
              </div>

              {campaign.strategy && (
                <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', background: 'var(--background-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--surface-border)' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>STRATEGY</div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {campaign.strategy.content_mix.map((item) => (
                      <span
                        key={item.type}
                        style={{ fontSize: '0.75rem', padding: '0.2rem 0.625rem', borderRadius: '999px', background: 'rgba(99,102,241,0.1)', color: 'var(--text-brand)' }}
                      >
                        {item.percentage}% {item.type}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </DashboardShell>
  );
}
