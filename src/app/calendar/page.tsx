'use client';

import { DashboardShell } from '@/components/layout/DashboardShell';
import { DEMO_POSTS } from '@/lib/demo/seed-data';
import { PLATFORM_LABELS } from '@/lib/utils';
import { Clock } from 'lucide-react';

// Build a 4-week calendar view
function getCalendarDays() {
  const days = [];
  const today = new Date();
  today.setDate(today.getDate() - today.getDay()); // Start from Sunday
  for (let i = 0; i < 28; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push(d);
  }
  return days;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarPage() {
  const days = getCalendarDays();
  const today = new Date();

  // Map posts to their recommended dates
  const postsByDate: Record<string, typeof DEMO_POSTS> = {};
  DEMO_POSTS.forEach((post) => {
    const date = new Date(post.recommended_time).toDateString();
    if (!postsByDate[date]) postsByDate[date] = [];
    postsByDate[date].push(post);
  });

  // Spread posts across various days for demo
  const spreadPosts: Record<string, typeof DEMO_POSTS> = {};
  DEMO_POSTS.forEach((post, i) => {
    const day = days[i * 3 + 1] || days[i % days.length];
    const key = day.toDateString();
    if (!spreadPosts[key]) spreadPosts[key] = [];
    spreadPosts[key].push(post);
  });

  return (
    <DashboardShell
      title="Content Calendar"
      description="AI-optimized posting schedule for the next 4 weeks"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Legend */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {[
            { label: 'Instagram', color: '#E1306C' },
            { label: 'LinkedIn', color: '#0A66C2' },
            { label: 'X (Twitter)', color: '#f8fafc' },
          ].map(({ label, color }) => (
            <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.775rem', color: 'var(--text-secondary)' }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: color, display: 'inline-block' }} />
              {label}
            </span>
          ))}
          <span style={{ fontSize: '0.775rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Clock size={12} />
            Times auto-optimized by AI
          </span>
        </div>

        {/* Calendar Grid */}
        <div className="card" style={{ padding: '1.25rem' }}>
          {/* Weekday Headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.25rem', marginBottom: '0.5rem' }}>
            {WEEKDAYS.map((day) => (
              <div key={day} style={{ textAlign: 'center', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', padding: '0.375rem 0' }}>
                {day}
              </div>
            ))}
          </div>

          {/* Day Cells */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.25rem' }}>
            {days.map((day) => {
              const isToday = day.toDateString() === today.toDateString();
              const isPast = day < today && !isToday;
              const dayPosts = spreadPosts[day.toDateString()] || [];

              return (
                <div
                  key={day.toISOString()}
                  style={{
                    minHeight: 80,
                    padding: '0.375rem',
                    borderRadius: 'var(--radius-sm)',
                    background: isToday ? 'rgba(99,102,241,0.12)' : isPast ? 'rgba(255,255,255,0.01)' : 'var(--surface)',
                    border: `1px solid ${isToday ? 'rgba(99,102,241,0.4)' : 'var(--surface-border)'}`,
                    opacity: isPast ? 0.5 : 1,
                    transition: 'all 0.2s',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: isToday ? 800 : 600,
                      color: isToday ? 'var(--brand-primary)' : 'var(--text-muted)',
                      marginBottom: 4,
                    }}
                  >
                    {day.getDate()}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {dayPosts.slice(0, 2).map((post) => {
                      const platformColors: Record<string, string> = {
                        instagram: '#E1306C',
                        linkedin: '#0A66C2',
                        x: 'rgba(255,255,255,0.7)',
                        demo: '#6366f1',
                      };
                      return (
                        <div
                          key={post.id}
                          style={{
                            padding: '2px 4px',
                            borderRadius: 3,
                            background: `${platformColors[post.platform]}25`,
                            borderLeft: `2px solid ${platformColors[post.platform]}`,
                            fontSize: '0.62rem',
                            color: 'var(--text-secondary)',
                            lineHeight: 1.3,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {new Date(post.recommended_time).getHours()}:00 · {post.content_type}
                        </div>
                      );
                    })}
                    {dayPosts.length > 2 && (
                      <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', paddingLeft: 4 }}>
                        +{dayPosts.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Posts List */}
        <div>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 1rem 0', color: 'var(--text-primary)' }}>
            Upcoming Posts
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {DEMO_POSTS.filter((p) => p.status !== 'published').map((post) => (
              <div
                key={post.id}
                className="card"
                style={{
                  padding: '1rem 1.25rem',
                  display: 'flex',
                  gap: '1rem',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '10px',
                    background: 'var(--background-secondary)',
                    border: '1px solid var(--surface-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    fontSize: '0.6rem',
                    fontWeight: 700,
                    color: 'var(--text-muted)',
                  }}
                >
                  <span style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-secondary)', lineHeight: 1 }}>
                    {new Date(post.recommended_time).getDate()}
                  </span>
                  <span style={{ fontSize: '0.6rem' }}>
                    {new Date(post.recommended_time).toLocaleString('en', { month: 'short' })}
                  </span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: 4 }}>
                    <span className={`platform-chip ${post.platform}`}>{PLATFORM_LABELS[post.platform]}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{post.content_type}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      · {new Date(post.recommended_time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{post.hook}</div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-success)', lineHeight: 1 }}>
                    {post.score.overall}
                  </div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>score</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
