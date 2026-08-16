'use client';

import Link from 'next/link';
import { Zap, CheckCircle2 } from 'lucide-react';
import { DEMO_AGENT_EVENTS } from '@/lib/demo/seed-data';

export function AgentStatusWidget() {
  const latest = DEMO_AGENT_EVENTS.slice(-3).reverse();

  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: 'var(--brand-subtle)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Zap size={14} color="var(--brand-400)" />
          </div>
          <h3 style={{ fontSize: 14, fontWeight: 700, margin: 0, color: 'var(--text-1)' }}>
            Agent Activity
          </h3>
        </div>
        <Link href="/agent" style={{ fontSize: 12, color: 'var(--text-brand)', textDecoration: 'none', fontWeight: 600 }}>
          View all →
        </Link>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {latest.map((event, i) => (
          <div key={event.id} className="agent-event">
            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{ marginTop: 3 }}>
                {i === 0 ? <div className="stage-dot active" /> : <CheckCircle2 size={12} color="var(--green)" />}
              </div>
              <div style={{ flex: 1 }}>
                <div className="agent-event-agent">{event.agent}</div>
                <div className="agent-event-msg">{event.message}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Link href="/agent" className="btn-primary" style={{ display: 'flex', width: '100%', marginTop: 16, justifyContent: 'center', textDecoration: 'none' }}>
        <Zap size={14} />
        Run AI Campaign
      </Link>
    </div>
  );
}
