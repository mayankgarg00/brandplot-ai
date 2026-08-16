'use client';

import { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { DEMO_LEARNING_REPORT } from '@/lib/demo/seed-data';
import { TrendingUp, TrendingDown, Plus, ArrowRight, Brain, CheckCircle2, Sparkles } from 'lucide-react';
import type { LearningInsight } from '@/lib/types';

function InsightRow({ insight }: { insight: LearningInsight }) {
  const isPositive = insight.delta >= 0;

  return (
    <div
      className="card"
      style={{
        borderLeft: `3px solid ${isPositive ? 'var(--color-success)' : 'var(--color-error)'}`,
        padding: '1rem 1.25rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.75rem' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: 4 }}>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '0.15rem 0.5rem',
                borderRadius: '999px',
                background: 'rgba(99,102,241,0.12)',
                color: 'var(--text-brand)',
                textTransform: 'capitalize',
              }}
            >
              {insight.content_type}
            </span>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              · {insight.metric.replace('_', ' ')}
            </span>
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            {insight.recommendation}
          </div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div
            style={{
              fontSize: '1.4rem',
              fontWeight: 900,
              color: isPositive ? 'var(--color-success)' : 'var(--color-error)',
              lineHeight: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              justifyContent: 'flex-end',
            }}
          >
            {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {Math.abs(insight.delta).toFixed(0)}%
          </div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 2 }}>
            vs benchmark
          </div>
        </div>
      </div>

      {/* Performance Bar */}
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>
            <span>Performance: {insight.performance.toLocaleString()}</span>
            <span>Benchmark: {insight.benchmark.toLocaleString()}</span>
          </div>
          <div style={{ position: 'relative', height: 6, background: 'var(--surface-elevated)', borderRadius: '999px', overflow: 'hidden' }}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                height: '100%',
                width: `${Math.min((insight.performance / (insight.performance + insight.benchmark)) * 100, 100)}%`,
                background: isPositive ? 'var(--color-success)' : 'var(--color-error)',
                borderRadius: '999px',
                transition: 'width 0.6s ease',
              }}
            />
          </div>
        </div>
        <div style={{ fontSize: '0.7rem', color: isPositive ? 'var(--color-success)' : 'var(--text-muted)', fontWeight: 700, flexShrink: 0 }}>
          {insight.confidence}% confidence
        </div>
      </div>
    </div>
  );
}

export default function LearningPage() {
  const [applied, setApplied] = useState(false);
  const report = DEMO_LEARNING_REPORT;

  return (
    <DashboardShell
      title="Learning & Optimization"
      description="The AI continuously learns from your performance to improve future campaigns"
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '1.75rem' }}>
        {/* Main */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Header */}
          <div
            style={{
              padding: '1.25rem 1.5rem',
              background: 'linear-gradient(135deg, rgba(99,102,241,0.1) 0%, rgba(139,92,246,0.08) 100%)',
              border: '1px solid rgba(99,102,241,0.25)',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
            }}
          >
            <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Brain size={24} color="var(--brand-primary)" />
            </div>
            <div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
                Learning Report · {report.period}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {report.insights.length} insights generated · {report.insights.filter(i => i.delta > 0).length} positive findings · {report.insights.filter(i => i.delta < 0).length} areas for improvement
              </div>
            </div>
            <span style={{ marginLeft: 'auto', fontSize: '0.7rem', padding: '0.2rem 0.6rem', borderRadius: '999px', background: 'rgba(99,102,241,0.15)', color: 'var(--text-brand)', fontWeight: 700 }}>
              DEMO DATA
            </span>
          </div>

          {/* Insights */}
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 1rem 0', color: 'var(--text-primary)' }}>
              Performance Insights
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {report.insights.map((insight) => (
                <InsightRow key={insight.id} insight={insight} />
              ))}
            </div>
          </div>
        </div>

        {/* Right: Strategy Adjustment */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.06) 0%, rgba(99,102,241,0.06) 100%)', border: '1px solid rgba(16,185,129,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <Sparkles size={16} color="var(--color-success)" />
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                AI Strategy Adjustment
              </h3>
            </div>

            {/* Increase */}
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-success)', letterSpacing: '0.06em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <TrendingUp size={11} /> INCREASE
              </div>
              {report.strategy_adjustment.increase.map((item, i) => (
                <div
                  key={i}
                  style={{
                    padding: '0.625rem 0.75rem',
                    background: 'var(--color-success-bg)',
                    border: '1px solid rgba(16,185,129,0.15)',
                    borderRadius: 'var(--radius-sm)',
                    marginBottom: '0.375rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>{item.type}</span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-success)' }}>+{item.by}%</span>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.reason}</div>
                </div>
              ))}
            </div>

            {/* Decrease */}
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-error)', letterSpacing: '0.06em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <TrendingDown size={11} /> DECREASE
              </div>
              {report.strategy_adjustment.decrease.map((item, i) => (
                <div
                  key={i}
                  style={{
                    padding: '0.625rem 0.75rem',
                    background: 'var(--color-error-bg)',
                    border: '1px solid rgba(239,68,68,0.15)',
                    borderRadius: 'var(--radius-sm)',
                    marginBottom: '0.375rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>{item.type}</span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-error)' }}>-{item.by}%</span>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.reason}</div>
                </div>
              ))}
            </div>

            {/* New Content */}
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--brand-primary)', letterSpacing: '0.06em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Plus size={11} /> NEW FORMATS
              </div>
              {report.strategy_adjustment.new_content.map((item, i) => (
                <div
                  key={i}
                  style={{
                    padding: '0.625rem 0.75rem',
                    background: 'rgba(99,102,241,0.08)',
                    border: '1px solid rgba(99,102,241,0.15)',
                    borderRadius: 'var(--radius-sm)',
                    marginBottom: '0.375rem',
                  }}
                >
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 3 }}>{item.type}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.reason}</div>
                </div>
              ))}
            </div>

            {/* Apply Button */}
            {!applied ? (
              <button
                className="btn-primary"
                onClick={() => setApplied(true)}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <ArrowRight size={14} />
                Apply to Next Campaign
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'center', padding: '0.625rem', background: 'var(--color-success-bg)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', color: 'var(--color-success)', fontWeight: 700 }}>
                <CheckCircle2 size={15} />
                Strategy applied! Next campaign will use these optimizations.
              </div>
            )}
          </div>

          {/* Key Takeaway */}
          <div className="card">
            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, margin: '0 0 0.875rem 0', color: 'var(--text-primary)' }}>
              Key Takeaway
            </h3>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--brand-primary)', lineHeight: 1.5, marginBottom: '0.75rem', fontStyle: 'italic' }}>
              &quot;Educational Reels are outperforming promotional posts by 2.1×&quot;
            </div>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
              BrandPilot doesn&apos;t just generate content. It continuously measures what works and adjusts your strategy — so every campaign learns from the last.
            </p>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
