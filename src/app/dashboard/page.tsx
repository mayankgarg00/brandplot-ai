'use client';

import Link from 'next/link';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { MetricsGrid } from '@/components/dashboard/MetricsGrid';
import { RecentCampaigns } from '@/components/dashboard/RecentCampaigns';
import { EngagementChart } from '@/components/dashboard/EngagementChart';
import { AgentStatusWidget } from '@/components/dashboard/AgentStatusWidget';
import { TopPostsWidget } from '@/components/dashboard/TopPostsWidget';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { Zap } from 'lucide-react';

export default function DashboardPage() {
  return (
    <DashboardShell
      title="Dashboard"
      description="NovaFit · Last 30 days · Demo data"
      actions={
        <Link href="/agent" className="btn-primary" style={{ textDecoration: 'none' }}>
          <Zap size={14} />
          Run AI Campaign
        </Link>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1400, margin: '0 auto' }}>
        {/* KPI Metrics */}
        <MetricsGrid />

        {/* Main Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>
          <EngagementChart />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <AgentStatusWidget />
            <QuickActions />
          </div>
        </div>

        {/* Bottom Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <RecentCampaigns />
          <TopPostsWidget />
        </div>
      </div>
    </DashboardShell>
  );
}
