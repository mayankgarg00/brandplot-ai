'use client';

import { useState, useCallback } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { AgentCommandCenter } from '@/components/agent/AgentCommandCenter';
import { CampaignResults } from '@/components/agent/CampaignResults';
import type { OrchestratorState } from '@/lib/types';

export default function AgentPage() {
  const [state, setState] = useState<OrchestratorState | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const handleCampaignComplete = useCallback((result: OrchestratorState) => {
    setState(result);
    setIsRunning(false);
  }, []);

  return (
    <DashboardShell
      title="Agent Command Center"
      description="Watch BrandPilot AI think, plan, create and optimize in real time"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <AgentCommandCenter
          onComplete={handleCampaignComplete}
          onRunningChange={setIsRunning}
          isRunning={isRunning}
        />
        {state && <CampaignResults state={state} />}
      </div>
    </DashboardShell>
  );
}
