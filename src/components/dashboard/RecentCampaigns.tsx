'use client';

import Link from 'next/link';
import { DEMO_CAMPAIGNS } from '@/lib/demo/seed-data';
import { formatDate } from '@/lib/utils';
import type { CampaignStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

const statusStyles: Record<CampaignStatus, string> = {
  draft: 'badge-neutral',
  strategy: 'badge-info',
  content: 'badge-info',
  scheduled: 'badge-warning',
  active: 'badge-success',
  completed: 'badge-brand',
  paused: 'badge-neutral',
};

export function RecentCampaigns() {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, margin: 0, color: 'var(--text-1)' }}>
          Active Campaigns
        </h3>
        <Link href="/campaigns" style={{ fontSize: 12, color: 'var(--text-brand)', textDecoration: 'none', fontWeight: 600 }}>
          View all →
        </Link>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
        {DEMO_CAMPAIGNS.map((campaign) => {
          const badgeClass = statusStyles[campaign.status] || 'badge-neutral';
          return (
            <div
              key={campaign.id}
              style={{
                padding: 14,
                background: 'var(--surface-2)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--r-md)',
                transition: 'all var(--t-fast)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)', marginBottom: 2 }}>
                    {campaign.name}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 8, lineHeight: 1.4 }}>
                    {campaign.goal.substring(0, 60)}...
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {campaign.platforms.map((p) => (
                      <span key={p} className={`platform-chip ${p}`}>{p}</span>
                    ))}
                  </div>
                </div>
                <span className={cn('badge', badgeClass)} style={{ textTransform: 'capitalize' }}>
                  {campaign.status}
                </span>
              </div>
              {campaign.start_date && (
                <div style={{ fontSize: 10, color: 'var(--text-4)', marginTop: 10, fontWeight: 500, letterSpacing: '0.02em' }}>
                  {formatDate(campaign.start_date)} → {campaign.end_date ? formatDate(campaign.end_date) : 'Ongoing'}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
