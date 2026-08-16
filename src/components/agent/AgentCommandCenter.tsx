'use client';

import { useState, useRef } from 'react';
import {
  Zap,
  Brain,
  BarChart3,
  Target,
  FileText,
  Star,
  Clock,
  Eye,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import type { AgentEvent, AgentStage, OrchestratorState, Platform } from '@/lib/types';
import { STAGE_LABELS } from '@/lib/utils';

interface AgentCommandCenterProps {
  onComplete: (state: OrchestratorState) => void;
  onRunningChange: (running: boolean) => void;
  isRunning: boolean;
}

const STAGES: { id: AgentStage; label: string; icon: React.ElementType; agent: string }[] = [
  { id: 'understand_goal', label: 'Understand Goal', icon: Target, agent: 'OrchestratorAgent' },
  { id: 'load_brand', label: 'Load Brand', icon: Brain, agent: 'BrandAgent' },
  { id: 'analyze_performance', label: 'Analyze Performance', icon: BarChart3, agent: 'AnalyticsAgent' },
  { id: 'create_strategy', label: 'Create Strategy', icon: Target, agent: 'StrategyAgent' },
  { id: 'generate_content', label: 'Generate Content', icon: FileText, agent: 'ContentAgent' },
  { id: 'score_content', label: 'Score Content', icon: Star, agent: 'ScoringAgent' },
  { id: 'optimize_schedule', label: 'Optimize Schedule', icon: Clock, agent: 'SchedulingAgent' },
  { id: 'human_review', label: 'Human Review', icon: Eye, agent: 'OrchestratorAgent' },
];

const PLATFORM_OPTIONS: { value: Platform; label: string }[] = [
  { value: 'instagram', label: '📸 Instagram' },
  { value: 'linkedin', label: '💼 LinkedIn' },
  { value: 'x', label: '🐦 X (Twitter)' },
];

function getStageStatus(
  stageId: AgentStage,
  currentStage: AgentStage
): 'complete' | 'active' | 'idle' {
  const stageOrder = STAGES.map((s) => s.id);
  const currentIdx = stageOrder.indexOf(currentStage);
  const stageIdx = stageOrder.indexOf(stageId);
  if (stageIdx < currentIdx) return 'complete';
  if (stageIdx === currentIdx) return 'active';
  return 'idle';
}

export function AgentCommandCenter({
  onComplete,
  onRunningChange,
  isRunning,
}: AgentCommandCenterProps) {
  const [goal, setGoal] = useState('');
  const [platforms, setPlatforms] = useState<Platform[]>(['instagram', 'linkedin', 'x']);
  const [currentStage, setCurrentStage] = useState<AgentStage>('idle');
  const [events, setEvents] = useState<AgentEvent[]>([]);
  const [error, setError] = useState<string | null>(null);
  const eventsRef = useRef<HTMLDivElement>(null);

  const togglePlatform = (platform: Platform) => {
    setPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
    );
  };

  const handleRun = async () => {
    if (!goal.trim() || platforms.length === 0) return;
    setError(null);
    setEvents([]);
    setCurrentStage('understand_goal');
    onRunningChange(true);

    try {
      const response = await fetch('/api/agent/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal, platforms, brandId: 'demo' }),
      });

      if (!response.ok || !response.body) {
        throw new Error('Failed to start campaign');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value);
        const lines = text.split('\n').filter(Boolean);

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const data = JSON.parse(line.slice(6));

            if (data.type === 'event') {
              setEvents((prev) => {
                const updated = [...prev, data.event];
                setTimeout(() => {
                  eventsRef.current?.scrollTo({ top: eventsRef.current.scrollHeight, behavior: 'smooth' });
                }, 50);
                return updated;
              });
            } else if (data.type === 'stage') {
              setCurrentStage(data.stage);
            } else if (data.type === 'complete') {
              onComplete(data.state);
            } else if (data.type === 'error') {
              setError(data.message);
            }
          } catch {
            // skip malformed lines
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setError(msg);
      onRunningChange(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '1.5rem' }}>
      {/* Left: Goal Input + Stage Pipeline */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Goal Input */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <Zap size={18} color="var(--brand-primary)" />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
              Run AI Campaign
            </h2>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
              Campaign Goal
            </label>
            <textarea
              className="input-field"
              rows={3}
              placeholder='e.g., "Launch our new AI fitness coach and drive 5,000 app downloads in 2 weeks"'
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              disabled={isRunning}
              style={{ resize: 'none' }}
            />
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
              Platforms
            </label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {PLATFORM_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => togglePlatform(value)}
                  disabled={isRunning}
                  style={{
                    padding: '0.4rem 0.875rem',
                    borderRadius: 'var(--radius-sm)',
                    border: `1px solid ${platforms.includes(value) ? 'var(--brand-primary)' : 'var(--surface-border)'}`,
                    background: platforms.includes(value) ? 'rgba(99,102,241,0.12)' : 'transparent',
                    color: platforms.includes(value) ? 'var(--text-brand)' : 'var(--text-secondary)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: isRunning ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s',
                    opacity: isRunning ? 0.6 : 1,
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <button
            className="btn-primary"
            onClick={handleRun}
            disabled={isRunning || !goal.trim() || platforms.length === 0}
            style={{ width: '100%', justifyContent: 'center', opacity: isRunning || !goal.trim() || platforms.length === 0 ? 0.5 : 1 }}
          >
            {isRunning ? (
              <>
                <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} />
                AI is Working...
              </>
            ) : (
              <>
                <Zap size={15} />
                Launch AI Campaign
              </>
            )}
          </button>

          {error && (
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', padding: '0.75rem', background: 'var(--color-error-bg)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--color-error)' }}>
              <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
              {error}
            </div>
          )}
        </div>

        {/* Pipeline Visualization */}
        <div className="card">
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 1.25rem 0', color: 'var(--text-primary)' }}>
            Agent Pipeline
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
            {STAGES.map((stage, index) => {
              const Icon = stage.icon;
              const status = currentStage === 'idle' ? 'idle' : getStageStatus(stage.id, currentStage);
              const isLast = index === STAGES.length - 1;

              return (
                <div key={stage.id} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  {/* Icon + Connector */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: `2px solid ${
                          status === 'complete'
                            ? 'var(--color-success)'
                            : status === 'active'
                            ? 'var(--brand-primary)'
                            : 'var(--surface-border)'
                        }`,
                        background:
                          status === 'complete'
                            ? 'var(--color-success-bg)'
                            : status === 'active'
                            ? 'rgba(99,102,241,0.15)'
                            : 'var(--surface)',
                        transition: 'all 0.4s',
                        zIndex: 1,
                      }}
                    >
                      {status === 'complete' ? (
                        <CheckCircle2 size={16} color="var(--color-success)" />
                      ) : status === 'active' ? (
                        <Loader2 size={14} color="var(--brand-primary)" style={{ animation: 'spin 1s linear infinite' }} />
                      ) : (
                        <Icon size={14} color="var(--text-muted)" />
                      )}
                    </div>
                    {!isLast && (
                      <div
                        style={{
                          width: 2,
                          height: 28,
                          background:
                            status === 'complete'
                              ? 'var(--color-success)'
                              : 'var(--surface-border)',
                          transition: 'background 0.4s',
                          margin: '4px 0',
                        }}
                      />
                    )}
                  </div>

                  {/* Content */}
                  <div style={{ paddingTop: 6, paddingBottom: isLast ? 0 : 20 }}>
                    <div
                      style={{
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color:
                          status === 'active'
                            ? 'var(--text-primary)'
                            : status === 'complete'
                            ? 'var(--color-success)'
                            : 'var(--text-muted)',
                        transition: 'color 0.3s',
                      }}
                    >
                      {stage.label}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {stage.agent}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Live Event Feed */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          {isRunning && (
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: 'var(--color-success)',
                animation: 'pulse 1s infinite',
                flexShrink: 0,
              }}
            />
          )}
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
            {isRunning ? 'Live Agent Feed' : 'Agent Log'}
          </h3>
        </div>

        <div
          ref={eventsRef}
          style={{
            flex: 1,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            maxHeight: '540px',
            paddingRight: 4,
          }}
        >
          {events.length === 0 ? (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-muted)',
                fontSize: '0.85rem',
                textAlign: 'center',
                gap: '0.75rem',
                padding: '3rem 1rem',
              }}
            >
              <Zap size={32} style={{ opacity: 0.3 }} />
              <div>
                Enter your campaign goal<br />and click Launch to begin
              </div>
            </div>
          ) : (
            events.map((event, i) => (
              <div
                key={event.id}
                className="animate-fade-in"
                style={{
                  padding: '0.75rem',
                  background: 'var(--background-secondary)',
                  border: '1px solid var(--surface-border)',
                  borderRadius: 'var(--radius-sm)',
                  borderLeft: `3px solid ${
                    event.stage === 'error'
                      ? 'var(--color-error)'
                      : event.stage === 'human_review'
                      ? 'var(--color-warning)'
                      : i === events.length - 1 && isRunning
                      ? 'var(--brand-primary)'
                      : 'var(--color-success)'
                  }`,
                  animationDelay: `${i * 20}ms`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: 4 }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-brand)' }}>
                    {event.agent}
                  </span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                    {STAGE_LABELS[event.stage] || event.stage}
                  </span>
                </div>
                <div style={{ fontSize: '0.775rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {event.message}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
