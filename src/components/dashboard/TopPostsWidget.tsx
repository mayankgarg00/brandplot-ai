'use client';

import { DEMO_POSTS } from '@/lib/demo/seed-data';
import { PLATFORM_LABELS } from '@/lib/utils';
import { Sparkles } from 'lucide-react';

export function TopPostsWidget() {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, margin: 0, color: 'var(--text-1)' }}>
          Top Performing AI Posts
        </h3>
        <span style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, letterSpacing: '0.04em' }}>BY SCORE</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
        {DEMO_POSTS.sort((a, b) => b.score.overall - a.score.overall).slice(0, 4).map((post, i) => (
          <div
            key={post.id}
            style={{
              display: 'flex',
              gap: 12,
              padding: 14,
              background: 'var(--surface-2)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--r-md)',
              transition: 'all var(--t-fast)',
            }}
          >
            {/* Rank */}
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: i === 0 ? 'rgba(99,102,241,0.15)' : 'var(--surface-1)',
              border: `1px solid ${i === 0 ? 'rgba(99,102,241,0.3)' : 'var(--border-default)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 800,
              color: i === 0 ? 'var(--brand-400)' : 'var(--text-3)',
              flexShrink: 0,
            }}>
              #{i + 1}
            </div>

            {/* Content */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <span className={`platform-chip ${post.platform}`}>{PLATFORM_LABELS[post.platform]}</span>
                <span style={{ fontSize: 10, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                  {post.content_type}
                </span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.4, fontWeight: 500 }}>
                {post.hook}
              </div>
            </div>

            {/* Score */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0, width: 44 }}>
              <div style={{
                fontSize: 16, fontWeight: 800,
                color: post.score.overall >= 90 ? 'var(--green)' : post.score.overall >= 80 ? 'var(--brand-400)' : 'var(--yellow)',
                display: 'flex', alignItems: 'center', gap: 2,
              }}>
                {post.score.overall}
              </div>
              <div style={{ fontSize: 9, color: 'var(--text-3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>score</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
