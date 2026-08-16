'use client';

import { useState } from 'react';
import type { OrchestratorState, GeneratedPost } from '@/lib/types';
import { PLATFORM_LABELS } from '@/lib/utils';
import {
  CheckCircle2,
  Clock,
  Star,
  ChevronDown,
  ChevronUp,
  ThumbsUp,
  Calendar,
  Target,
} from 'lucide-react';

interface CampaignResultsProps {
  state: OrchestratorState;
}

function ScoreBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{ marginBottom: '0.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>
        <span>{label}</span>
        <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{value}</span>
      </div>
      <div className="progress-bar">
        <div
          className="progress-bar-fill"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
    </div>
  );
}

function PostCard({ post }: { post: GeneratedPost }) {
  const [expanded, setExpanded] = useState(false);

  const scoreColor =
    post.score.overall >= 90
      ? 'var(--color-success)'
      : post.score.overall >= 80
      ? 'var(--brand-primary)'
      : 'var(--color-warning)';

  return (
    <div
      className="card"
      style={{
        background: 'var(--background-secondary)',
        borderLeft: `3px solid ${scoreColor}`,
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.75rem' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span className={`platform-chip ${post.platform}`}>{PLATFORM_LABELS[post.platform]}</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
              {post.content_type}
            </span>
          </div>
          <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.4 }}>
            {post.hook}
          </div>
        </div>
        <div style={{ textAlign: 'center', flexShrink: 0 }}>
          <div style={{ fontSize: '1.75rem', fontWeight: 900, color: scoreColor, lineHeight: 1 }}>
            {post.score.overall}
          </div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>/100</div>
        </div>
      </div>

      {/* Caption preview */}
      <div
        style={{
          fontSize: '0.8rem',
          color: 'var(--text-secondary)',
          lineHeight: 1.6,
          background: 'var(--surface)',
          border: '1px solid var(--surface-border)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.75rem',
          marginBottom: '0.75rem',
          whiteSpace: 'pre-line',
          maxHeight: expanded ? 'none' : '80px',
          overflow: expanded ? 'visible' : 'hidden',
        }}
      >
        {post.caption}
      </div>

      {/* Expand/Collapse */}
      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--text-brand)',
          fontSize: '0.75rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          marginBottom: expanded ? '1rem' : 0,
          padding: 0,
        }}
      >
        {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        {expanded ? 'Show less' : 'Show more'}
      </button>

      {/* Expanded Details */}
      {expanded && (
        <div className="animate-fade-in">
          {/* Hashtags */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginBottom: '1rem' }}>
            {post.hashtags.map((tag) => (
              <span
                key={tag}
                style={{
                  fontSize: '0.72rem',
                  padding: '0.15rem 0.5rem',
                  borderRadius: '999px',
                  background: 'rgba(99,102,241,0.1)',
                  color: 'var(--text-brand)',
                }}
              >
                #{tag}
              </span>
            ))}
          </div>

          {/* CTA */}
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>CTA:</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-success)', fontWeight: 600 }}>{post.cta}</span>
          </div>

          {/* Score Breakdown */}
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Star size={13} />
              Score Breakdown
            </div>
            <ScoreBar label="Brand Alignment" value={post.score.brand_alignment} color="#6366f1" />
            <ScoreBar label="Audience Relevance" value={post.score.audience_relevance} color="#8b5cf6" />
            <ScoreBar label="Hook Strength" value={post.score.hook_strength} color="#ec4899" />
            <ScoreBar label="Platform Fit" value={post.score.platform_fit} color="#22d3ee" />
            <ScoreBar label="CTA Quality" value={post.score.cta_quality} color="#10b981" />
            <ScoreBar label="Engagement Potential" value={post.score.engagement_potential} color="#f59e0b" />
          </div>

          {/* Improvements */}
          {post.score.improvements.length > 0 && (
            <div style={{ background: 'var(--color-warning-bg)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 'var(--radius-sm)', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-warning)', marginBottom: '0.5rem' }}>
                Suggested Improvements
              </div>
              {post.score.improvements.map((imp, i) => (
                <div key={i} style={{ fontSize: '0.775rem', color: 'var(--text-secondary)', marginBottom: 4, display: 'flex', gap: '0.5rem' }}>
                  <span style={{ color: 'var(--color-warning)', flexShrink: 0 }}>→</span>
                  {imp}
                </div>
              ))}
            </div>
          )}

          {/* Recommended Time */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.75rem', fontSize: '0.775rem', color: 'var(--text-secondary)' }}>
            <Clock size={12} />
            <span style={{ color: 'var(--text-muted)' }}>Recommended:</span>
            {new Date(post.recommended_time).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
          </div>
        </div>
      )}

      {/* Approval actions */}
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--surface-border)' }}>
        <button
          className="btn-primary"
          style={{ flex: 1, justifyContent: 'center', padding: '0.5rem' }}
        >
          <ThumbsUp size={13} />
          Approve
        </button>
        <button
          className="btn-ghost"
          style={{ flex: 1, justifyContent: 'center', padding: '0.5rem' }}
        >
          <Calendar size={13} />
          Schedule
        </button>
      </div>
    </div>
  );
}

export function CampaignResults({ state }: CampaignResultsProps) {
  const [activeTab, setActiveTab] = useState<'posts' | 'strategy' | 'schedule'>('posts');

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div
        style={{
          padding: '1.25rem 1.5rem',
          background: 'var(--color-success-bg)',
          border: '1px solid rgba(16,185,129,0.2)',
          borderRadius: 'var(--radius-lg)',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
        }}
      >
        <CheckCircle2 size={20} color="var(--color-success)" />
        <div>
          <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Campaign Ready for Review
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
            {state.posts?.length || 0} posts generated · Avg score {state.posts ? Math.round(state.posts.reduce((s, p) => s + p.score.overall, 0) / state.posts.length) : 0}/100 · Awaiting your approval
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem', background: 'var(--surface)', padding: '0.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--surface-border)', width: 'fit-content' }}>
        {(['posts', 'strategy', 'schedule'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: activeTab === tab ? 'var(--brand-primary)' : 'transparent',
              color: activeTab === tab ? 'white' : 'var(--text-secondary)',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              textTransform: 'capitalize',
              transition: 'all 0.2s',
            }}
          >
            {tab === 'posts' ? `Generated Posts (${state.posts?.length || 0})` : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Posts Tab */}
      {activeTab === 'posts' && state.posts && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
          {state.posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {/* Strategy Tab */}
      {activeTab === 'strategy' && state.strategy && (
        <div className="card animate-fade-in">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <Target size={16} color="var(--brand-primary)" />
            <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Campaign Strategy</h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>OBJECTIVE</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{state.strategy.objective}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>TARGET AUDIENCE</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{state.strategy.audience}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>CONTENT MIX</div>
              {state.strategy.content_mix.map((item) => (
                <div key={item.type} style={{ marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{item.type}</span>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{item.percentage}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-bar-fill" style={{ width: `${item.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>CTA STRATEGY</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{state.strategy.cta_strategy}</div>
              <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>RATIONALE</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5, fontStyle: 'italic' }}>{state.strategy.rationale}</div>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Tab */}
      {activeTab === 'schedule' && state.schedule && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {state.schedule.map((rec) => (
            <div key={rec.platform} className="card" style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
              <span className={`platform-chip ${rec.platform}`} style={{ fontSize: '0.875rem', padding: '0.375rem 0.875rem' }}>
                {PLATFORM_LABELS[rec.platform]}
              </span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
                  {rec.day_of_week} at {rec.hour}:00
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{rec.reason}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-success)' }}>{rec.confidence}%</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>confidence</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
