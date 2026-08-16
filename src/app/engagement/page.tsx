'use client';

import { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { DEMO_COMMENTS } from '@/lib/demo/seed-data';
import type { Comment, Sentiment, Intent, Priority } from '@/lib/types';
import {
  MessageCircle,
  ThumbsUp,
  ThumbsDown,
  Minus,
  CheckCircle2,
  XCircle,
  Shield,
  HelpCircle,
  ShoppingBag,
  Star,
  AlertCircle,
  Ban,
} from 'lucide-react';
import { PLATFORM_LABELS, formatTime } from '@/lib/utils';

const sentimentColors: Record<Sentiment, { color: string; bg: string; Icon: React.ElementType }> = {
  positive: { color: 'var(--color-success)', bg: 'var(--color-success-bg)', Icon: ThumbsUp },
  neutral: { color: 'var(--color-info)', bg: 'var(--color-info-bg)', Icon: Minus },
  negative: { color: 'var(--color-error)', bg: 'var(--color-error-bg)', Icon: ThumbsDown },
};

const intentIcons: Record<Intent, React.ElementType> = {
  question: HelpCircle,
  praise: Star,
  complaint: AlertCircle,
  purchase: ShoppingBag,
  feedback: MessageCircle,
  spam: Ban,
  other: Minus,
};

const priorityStyles: Record<Priority, { color: string; label: string }> = {
  low: { color: 'var(--text-muted)', label: 'Low' },
  medium: { color: 'var(--color-warning)', label: 'Medium' },
  high: { color: 'var(--color-info)', label: 'High' },
  critical: { color: 'var(--color-error)', label: 'Critical' },
};

function CommentCard({ comment }: { comment: Comment }) {
  const [replyText, setReplyText] = useState(comment.suggested_reply || '');
  const [status, setStatus] = useState(comment.reply_status);
  const sentiment = sentimentColors[comment.sentiment];
  const SentimentIcon = sentiment.Icon;
  const IntentIcon = intentIcons[comment.intent] || Minus;
  const priority = priorityStyles[comment.priority];
  const requiresHumanApproval = comment.sentiment === 'negative' || comment.priority === 'critical';

  return (
    <div
      className="card animate-fade-in"
      style={{
        borderLeft: `3px solid ${
          comment.sentiment === 'negative'
            ? 'var(--color-error)'
            : comment.sentiment === 'positive'
            ? 'var(--color-success)'
            : 'var(--color-info)'
        }`,
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.875rem' }}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            background: 'var(--brand-gradient)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.85rem',
            fontWeight: 700,
            color: 'white',
            flexShrink: 0,
          }}
        >
          {comment.author[0].toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
              @{comment.author}
            </span>
            <span className={`platform-chip ${comment.platform}`}>{PLATFORM_LABELS[comment.platform]}</span>
            <span style={{ fontSize: '0.72rem', color: priority.color, fontWeight: 700, padding: '0.15rem 0.4rem', borderRadius: '999px', background: `${priority.color}15` }}>
              {priority.label}
            </span>
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }} suppressHydrationWarning>
            {formatTime(comment.created_at)}
          </div>
        </div>
        {/* Classification badges */}
        <div style={{ display: 'flex', gap: '0.375rem', alignItems: 'flex-start' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '0.2rem 0.5rem', borderRadius: '999px', background: sentiment.bg, color: sentiment.color, fontSize: '0.7rem', fontWeight: 700 }}>
            <SentimentIcon size={10} />
            {comment.sentiment}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '0.2rem 0.5rem', borderRadius: '999px', background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', fontSize: '0.7rem', fontWeight: 600 }}>
            <IntentIcon size={10} />
            {comment.intent}
          </span>
        </div>
      </div>

      {/* Comment Text */}
      <div
        style={{
          padding: '0.75rem',
          background: 'var(--background-secondary)',
          border: '1px solid var(--surface-border)',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.875rem',
          color: 'var(--text-secondary)',
          lineHeight: 1.6,
          marginBottom: '0.875rem',
        }}
      >
        &quot;{comment.content}&quot;
      </div>

      {/* Human Approval Warning */}
      {requiresHumanApproval && status === 'pending' && (
        <div
          style={{
            display: 'flex',
            gap: '0.5rem',
            padding: '0.625rem 0.75rem',
            background: 'var(--color-error-bg)',
            border: '1px solid rgba(239,68,68,0.2)',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '0.875rem',
            fontSize: '0.775rem',
            color: 'var(--color-error)',
          }}
        >
          <Shield size={14} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>
            <strong>Human Approval Required</strong> — This {comment.sentiment} comment requires review before publishing.
          </span>
        </div>
      )}

      {/* AI Reply Draft */}
      {comment.intent !== 'spam' && (
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.5rem', display: 'flex', gap: 6, alignItems: 'center' }}>
            <MessageCircle size={12} />
            AI Draft Reply
          </div>
          <textarea
            className="input-field"
            rows={3}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            style={{ marginBottom: '0.75rem', fontSize: '0.825rem' }}
            disabled={status === 'published' || status === 'rejected'}
          />
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {status === 'pending' || status === 'draft' ? (
              <>
                <button
                  className="btn-primary"
                  style={{ flex: 1, justifyContent: 'center', padding: '0.5rem' }}
                  onClick={() => setStatus('approved')}
                >
                  <CheckCircle2 size={13} />
                  Approve & Send
                </button>
                <button
                  className="btn-ghost"
                  style={{ justifyContent: 'center', padding: '0.5rem 0.75rem' }}
                  onClick={() => setStatus('rejected')}
                >
                  <XCircle size={13} />
                  Reject
                </button>
              </>
            ) : status === 'approved' ? (
              <div style={{ flex: 1, display: 'flex', gap: 6, alignItems: 'center', padding: '0.5rem 0.75rem', background: 'var(--color-success-bg)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', color: 'var(--color-success)', fontWeight: 600 }}>
                <CheckCircle2 size={14} />
                Reply approved and sent
              </div>
            ) : status === 'rejected' ? (
              <div style={{ flex: 1, display: 'flex', gap: 6, alignItems: 'center', padding: '0.5rem 0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <XCircle size={14} />
                Reply rejected
              </div>
            ) : null}
          </div>
        </div>
      )}

      {comment.intent === 'spam' && (
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '0.5rem 0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <Ban size={13} />
          Spam detected — no reply generated
        </div>
      )}
    </div>
  );
}

export default function EngagementPage() {
  const [filter, setFilter] = useState<'all' | Sentiment>('all');
  const comments = filter === 'all' ? DEMO_COMMENTS : DEMO_COMMENTS.filter((c) => c.sentiment === filter);
  const pending = DEMO_COMMENTS.filter((c) => c.reply_status === 'pending').length;

  return (
    <DashboardShell
      title="Engagement"
      description="AI-analyzed comments with suggested replies and human-in-the-loop approval"
    >
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Comments', value: DEMO_COMMENTS.length, color: '#6366f1' },
          { label: 'Positive', value: DEMO_COMMENTS.filter((c) => c.sentiment === 'positive').length, color: 'var(--color-success)' },
          { label: 'Needs Attention', value: DEMO_COMMENTS.filter((c) => c.priority === 'high' || c.priority === 'critical').length, color: 'var(--color-warning)' },
          { label: 'Awaiting Approval', value: pending, color: 'var(--color-error)' },
        ].map((stat) => (
          <div key={stat.label} className="card" style={{ padding: '1rem' }}>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: stat.color, lineHeight: 1 }}>{stat.value}</div>
            <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: 4 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
        {(['all', 'positive', 'neutral', 'negative'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '0.375rem 0.875rem',
              borderRadius: 'var(--radius-sm)',
              border: `1px solid ${filter === f ? 'var(--brand-primary)' : 'var(--surface-border)'}`,
              background: filter === f ? 'rgba(99,102,241,0.12)' : 'transparent',
              color: filter === f ? 'var(--text-brand)' : 'var(--text-secondary)',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              textTransform: 'capitalize',
              transition: 'all 0.2s',
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Comments Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '1.25rem' }}>
        {comments.map((comment) => (
          <CommentCard key={comment.id} comment={comment} />
        ))}
      </div>
    </DashboardShell>
  );
}
