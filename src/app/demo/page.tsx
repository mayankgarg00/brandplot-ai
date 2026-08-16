'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Play, Pause, RotateCcw, ChevronLeft, ChevronRight,
  X, CheckCircle2, Zap, Brain, BarChart3, Target,
  FileText, Star, Clock, Eye, TrendingUp, MessageCircle,
  Calendar, Settings, Loader2,
} from 'lucide-react';
import type { AgentEvent, AgentStage, OrchestratorState } from '@/lib/types';
import { STAGE_LABELS } from '@/lib/utils';

// ─── Step definitions ───────────────────────────────────────────────────────

interface DemoStepDef {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ElementType;
  color: string;
  duration: number; // seconds to auto-advance (0 = no auto)
  component: React.FC<{ onReady?: () => void }>;
}

// ─── Mini components for each step ──────────────────────────────────────────

function StepDashboard() {
  const metrics = [
    { label: 'Followers', value: '42,840', delta: '+14%', color: '#6366f1' },
    { label: 'Reach', value: '284.2K', delta: '+21%', color: '#8b5cf6' },
    { label: 'Engagement', value: '6.48%', delta: '+32%', color: '#22d3ee' },
    { label: 'Saves', value: '12,400', delta: '+18%', color: '#10b981' },
    { label: 'Clicks', value: '8,240', delta: '+9%', color: '#f59e0b' },
    { label: 'Impressions', value: '1.2M', delta: '+27%', color: '#ec4899' },
  ];
  return (
    <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>30-Day Performance · NovaFit Brand</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
        {metrics.map((m, i) => (
          <div
            key={m.label}
            className="metric-card animate-fade-in"
            style={{ animationDelay: `${i * 80}ms`, padding: '0.875rem' }}
          >
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: 6, letterSpacing: '0.05em' }}>{m.label.toUpperCase()}</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text-primary)', lineHeight: 1 }}>{m.value}</div>
            <div style={{ marginTop: 6, fontSize: '0.72rem', color: 'var(--color-success)', fontWeight: 700 }}>↑ {m.delta} vs last month</div>
            <div style={{ marginTop: 8, height: 3, background: 'var(--surface-elevated)', borderRadius: 999 }}>
              <div style={{ height: '100%', background: m.color, width: '75%', borderRadius: 999, transition: 'width 1s ease' }} />
            </div>
          </div>
        ))}
      </div>
      <div style={{ padding: '0.875rem', background: 'var(--surface)', border: '1px solid var(--surface-border)', borderRadius: 'var(--radius-md)' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.625rem' }}>Agent Activity</div>
        {['StrategyAgent created Q3 Growth Campaign', 'ContentAgent generated 9 posts', 'ScoringAgent: avg score 91/100'].map((msg, i) => (
          <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4, fontSize: '0.775rem', color: 'var(--text-muted)' }}>
            <div className="stage-dot active" style={{ animation: i === 0 ? 'pulse 1s infinite' : 'none', opacity: i === 0 ? 1 : 0.5 }} />
            {msg}
          </div>
        ))}
      </div>
    </div>
  );
}

function StepBrandBrain() {
  const fields = [
    { label: 'Brand', value: 'NovaFit', color: '#6366f1' },
    { label: 'Industry', value: 'Fitness Technology', color: '#8b5cf6' },
    { label: 'Audience', value: '18-30 professionals who want to get fit smarter', color: '#22d3ee' },
  ];
  const tags = {
    'Tone': ['Energetic', 'Motivational', 'Scientifically-backed'],
    'Personality': ['Bold', 'Empowering', 'Data-driven'],
    'Content Pillars': ['AI Fitness Tech', 'Success Stories', 'Science of Fitness', 'Nutrition', 'Mental Health'],
    'Forbidden': ['cheap', 'easy', 'quick fix', 'no pain'],
  };
  const colors: Record<string, string> = { Tone: '#6366f1', Personality: '#8b5cf6', 'Content Pillars': '#22d3ee', Forbidden: '#ef4444' };

  return (
    <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
      {fields.map((f) => (
        <div key={f.label} style={{ display: 'flex', gap: '0.75rem' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, minWidth: 70, paddingTop: 3 }}>{f.label}</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: 600 }}>{f.value}</span>
        </div>
      ))}
      {Object.entries(tags).map(([group, items]) => (
        <div key={group}>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: 6, letterSpacing: '0.05em' }}>{group.toUpperCase()}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
            {items.map((tag) => (
              <span key={tag} style={{ padding: '0.2rem 0.625rem', borderRadius: 999, background: `${colors[group]}15`, color: colors[group], fontSize: '0.75rem', fontWeight: 600, border: `1px solid ${colors[group]}25` }}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      ))}
      <div style={{ marginTop: '0.5rem', padding: '0.875rem', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.6, fontStyle: 'italic' }}>
        &quot;NovaFit is a bold fitness technology brand with an energetic, scientifically-backed voice. Content emphasizes AI Fitness Tech, Success Stories, and Science — targeting data-driven 18-30 professionals.&quot;
      </div>
    </div>
  );
}

function StepAgentGoal() {
  const [typed, setTyped] = useState('');
  const goal = 'Launch our new AI fitness coach and drive 5,000 app downloads in 2 weeks';
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      if (i <= goal.length) {
        setTyped(goal.slice(0, i));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 28);
    return () => clearInterval(interval);
  }, []);

  const platforms = ['📸 Instagram', '💼 LinkedIn', '🐦 X (Twitter)'];
  return (
    <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.5rem' }}>Campaign Goal</div>
        <div style={{ padding: '0.875rem', background: 'var(--surface)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.6, minHeight: 70, position: 'relative' }}>
          {typed}
          <span style={{ animation: 'blink 1s infinite', opacity: typed.length < goal.length ? 1 : 0 }}>|</span>
        </div>
      </div>
      <div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.5rem' }}>Platforms</div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {platforms.map((p) => (
            <span key={p} style={{ padding: '0.375rem 0.875rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--brand-primary)', background: 'rgba(99,102,241,0.12)', color: 'var(--text-brand)', fontSize: '0.8rem', fontWeight: 600 }}>{p}</span>
          ))}
        </div>
      </div>
      <div style={{ padding: '0.875rem', background: 'rgba(99,102,241,0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(99,102,241,0.2)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
        <strong style={{ color: 'var(--text-brand)' }}>Next:</strong> Click &quot;Launch AI Campaign&quot; → 8 specialized agents will start working simultaneously
      </div>
      <style jsx>{`@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }`}</style>
    </div>
  );
}

const PIPELINE_STAGES = [
  { id: 'understand_goal', label: 'Understand Goal', icon: Target, agent: 'OrchestratorAgent', msg: 'Parsing campaign objective: drive 5K app downloads in 2 weeks via fitness coach launch' },
  { id: 'load_brand', label: 'Load Brand Brain', icon: Brain, agent: 'BrandAgent', msg: 'Loaded NovaFit brand: energetic, science-backed, audience 18-30 professionals' },
  { id: 'analyze_performance', label: 'Analyze Performance', icon: BarChart3, agent: 'AnalyticsAgent', msg: 'Educational Reels 2.1× better than static. Peak times: 7am Tue, 8am Wed, 8pm Thu' },
  { id: 'create_strategy', label: 'Create Strategy', icon: Target, agent: 'StrategyAgent', msg: 'Strategy: 40% Educational Reels, 30% Carousels, 20% Stories, 10% Static — CTA: "Download Free"' },
  { id: 'generate_content', label: 'Generate Content', icon: FileText, agent: 'ContentAgent', msg: 'Generated 9 platform-specific posts with hooks, captions, hashtags, and CTAs' },
  { id: 'score_content', label: 'Score Content', icon: Star, agent: 'ScoringAgent', msg: 'Avg score: 91/100. Top post: "Stop using outdated fitness apps" — 94/100' },
  { id: 'optimize_schedule', label: 'Optimize Schedule', icon: Clock, agent: 'SchedulingAgent', msg: 'Scheduled: Instagram Tue 7am, LinkedIn Wed 8am, X Thu 8pm — peak engagement windows' },
  { id: 'human_review', label: 'Human Review', icon: Eye, agent: 'OrchestratorAgent', msg: '✅ Campaign ready. 9 posts awaiting your approval before publish.' },
];

function StepPipeline() {
  const [activeIdx, setActiveIdx] = useState(-1);
  const [events, setEvents] = useState<{ agent: string; msg: string }[]>([]);
  const eventsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveIdx(-1);
    setEvents([]);
    let idx = 0;
    const run = () => {
      if (idx >= PIPELINE_STAGES.length) return;
      const stage = PIPELINE_STAGES[idx];
      setActiveIdx(idx);
      setEvents((prev) => [...prev, { agent: stage.agent, msg: stage.msg }]);
      setTimeout(() => {
        eventsRef.current?.scrollTo({ top: eventsRef.current.scrollHeight, behavior: 'smooth' });
      }, 50);
      idx++;
      if (idx < PIPELINE_STAGES.length) setTimeout(run, 1200);
    };
    const t = setTimeout(run, 400);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', padding: '1.25rem', height: '100%' }}>
      {/* Pipeline */}
      <div>
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: '0.75rem', letterSpacing: '0.05em' }}>AGENT PIPELINE</div>
        {PIPELINE_STAGES.map((stage, i) => {
          const Icon = stage.icon;
          const done = i < activeIdx;
          const active = i === activeIdx;
          return (
            <div key={stage.id} style={{ display: 'flex', gap: '0.625rem', alignItems: 'flex-start', marginBottom: i === PIPELINE_STAGES.length - 1 ? 0 : '0.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: `2px solid ${done ? 'var(--color-success)' : active ? 'var(--brand-primary)' : 'var(--surface-border)'}`,
                  background: done ? 'var(--color-success-bg)' : active ? 'rgba(99,102,241,0.15)' : 'var(--surface)',
                  transition: 'all 0.3s',
                }}>
                  {done ? <CheckCircle2 size={12} color="var(--color-success)" /> : active ? <Loader2 size={11} color="var(--brand-primary)" style={{ animation: 'spin 1s linear infinite' }} /> : <Icon size={11} color="var(--text-muted)" />}
                </div>
                {i < PIPELINE_STAGES.length - 1 && <div style={{ width: 2, height: 16, background: done ? 'var(--color-success)' : 'var(--surface-border)', margin: '2px 0', transition: 'background 0.3s' }} />}
              </div>
              <div style={{ paddingTop: 4 }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: active ? 'var(--text-primary)' : done ? 'var(--color-success)' : 'var(--text-muted)', transition: 'color 0.3s' }}>{stage.label}</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{stage.agent}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Feed */}
      <div>
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: '0.75rem', letterSpacing: '0.05em', display: 'flex', gap: 6, alignItems: 'center' }}>
          {activeIdx >= 0 && activeIdx < PIPELINE_STAGES.length && <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--color-success)', animation: 'pulse 1s infinite', display: 'inline-block' }} />}
          LIVE AGENT FEED
        </div>
        <div ref={eventsRef} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: 280, overflowY: 'auto' }}>
          {events.map((e, i) => (
            <div key={i} className="animate-fade-in" style={{ padding: '0.5rem 0.625rem', background: 'var(--background-secondary)', border: '1px solid var(--surface-border)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--brand-primary)', fontSize: '0.72rem' }}>
              <div style={{ color: 'var(--text-brand)', fontWeight: 700, marginBottom: 2 }}>{e.agent}</div>
              <div style={{ color: 'var(--text-secondary)', lineHeight: 1.4 }}>{e.msg}</div>
            </div>
          ))}
          {events.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', padding: '1rem' }}>Starting agents...</div>}
        </div>
      </div>
      <style jsx>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  );
}

function StepResults() {
  const posts = [
    { platform: 'instagram', type: 'Reel', hook: 'Stop using outdated fitness apps. Here\'s what AI coaching actually looks like 👇', score: 94, tags: ['fitness', 'AI', 'novafit'] },
    { platform: 'linkedin', type: 'Article', hook: 'We analyzed 10,000 workout plans. Here\'s what the data says about getting results faster', score: 91, tags: ['fitness', 'data', 'performance'] },
    { platform: 'x', type: 'Thread', hook: 'Hot take: most fitness apps are designed for engagement, not results. Thread 🧵', score: 88, tags: ['fitnesstech', 'AI'] },
  ];
  const platformColors: Record<string, string> = { instagram: '#E1306C', linkedin: '#0A66C2', x: '#e2e8f0' };

  return (
    <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
      <div style={{ display: 'flex', gap: '1rem' }}>
        {[['9', 'Posts Generated'], ['91', 'Avg Score'], ['3', 'Platforms']].map(([val, label]) => (
          <div key={label} style={{ flex: 1, padding: '0.75rem', background: 'var(--surface)', border: '1px solid var(--surface-border)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--brand-primary)' }}>{val}</div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>
      {posts.map((post) => (
        <div key={post.hook} style={{ padding: '0.875rem', background: 'var(--surface)', border: '1px solid var(--surface-border)', borderRadius: 'var(--radius-md)', borderLeft: `3px solid ${platformColors[post.platform]}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <div style={{ display: 'flex', gap: '0.375rem' }}>
              <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem', borderRadius: 999, background: `${platformColors[post.platform]}20`, color: platformColors[post.platform], fontWeight: 700 }}>{post.platform}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{post.type}</span>
            </div>
            <span style={{ fontSize: '1.1rem', fontWeight: 900, color: post.score >= 90 ? 'var(--color-success)' : 'var(--brand-primary)' }}>{post.score}<span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>/100</span></span>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 8 }}>&quot;{post.hook}&quot;</div>
          <div style={{ display: 'flex', gap: '0.375rem' }}>
            {post.tags.map((t) => <span key={t} style={{ fontSize: '0.68rem', padding: '0.1rem 0.4rem', borderRadius: 999, background: 'rgba(99,102,241,0.1)', color: 'var(--text-brand)' }}>#{t}</span>)}
          </div>
          <div style={{ marginTop: 10, display: 'flex', gap: '0.5rem' }}>
            <button className="btn-primary" style={{ fontSize: '0.72rem', padding: '0.3rem 0.75rem', flex: 1, justifyContent: 'center' }}><CheckCircle2 size={11} /> Approve</button>
            <button className="btn-ghost" style={{ fontSize: '0.72rem', padding: '0.3rem 0.75rem', flex: 1, justifyContent: 'center' }}>Edit</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function StepCalendar() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const today = new Date().getDay();
  const events: Record<number, { platform: string; time: string; type: string; color: string }[]> = {
    1: [{ platform: 'IG', time: '7:00 AM', type: 'Reel', color: '#E1306C' }],
    2: [{ platform: 'LI', time: '8:00 AM', type: 'Article', color: '#0A66C2' }],
    3: [{ platform: 'X', time: '8:00 PM', type: 'Thread', color: '#e2e8f0' }, { platform: 'IG', time: '12:00 PM', type: 'Story', color: '#E1306C' }],
    5: [{ platform: 'IG', time: '7:00 AM', type: 'Carousel', color: '#E1306C' }],
  };

  return (
    <div style={{ padding: '1.25rem' }}>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: '0.875rem' }}>
        WEEK VIEW — AI-Optimized Schedule
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.375rem', marginBottom: '0.5rem' }}>
        {days.map((d) => <div key={d} style={{ textAlign: 'center', fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>{d}</div>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.375rem' }}>
        {days.map((_, i) => {
          const dayEvents = events[i] || [];
          const isToday = i === (today === 0 ? 6 : today - 1);
          return (
            <div key={i} style={{ minHeight: 80, padding: '0.375rem', borderRadius: 8, background: isToday ? 'rgba(99,102,241,0.1)' : 'var(--surface)', border: `1px solid ${isToday ? 'rgba(99,102,241,0.35)' : 'var(--surface-border)'}` }}>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: isToday ? 'var(--brand-primary)' : 'var(--text-muted)', marginBottom: 4 }}>{i + 1}</div>
              {dayEvents.map((ev, j) => (
                <div key={j} style={{ padding: '2px 4px', marginBottom: 2, borderRadius: 3, background: `${ev.color}20`, borderLeft: `2px solid ${ev.color}`, fontSize: '0.6rem', color: 'var(--text-secondary)', lineHeight: 1.3 }}>
                  <div style={{ fontWeight: 700 }}>{ev.time}</div>
                  <div>{ev.platform} · {ev.type}</div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
        <strong style={{ color: 'var(--color-success)' }}>✓ All times AI-optimized</strong> — based on your audience&apos;s peak engagement windows across platforms
      </div>
    </div>
  );
}

function StepEngagement() {
  const [replyStatuses, setReplyStatuses] = useState<Record<number, 'pending' | 'approved' | 'rejected'>>({ 0: 'pending', 1: 'pending', 2: 'pending' });
  const comments = [
    { author: 'alex_runs', platform: 'instagram', sentiment: 'positive', intent: 'praise', text: 'This app literally changed my life 🔥 down 15lbs in 6 weeks!', reply: 'Alex, that\'s incredible! 15lbs in 6 weeks is exactly the kind of transformation we design for. Keep crushing it! 💪', priority: 'low' },
    { author: 'skeptic_mike', platform: 'linkedin', sentiment: 'negative', intent: 'complaint', text: 'Another overhyped AI fitness app that won\'t deliver. Show me the real science.', reply: 'Hi Mike, completely fair challenge. Our methodology is peer-reviewed — here\'s a direct link to our published study. Happy to send the full PDF.', priority: 'critical' },
    { author: 'coach_sarah', platform: 'x', sentiment: 'neutral', intent: 'question', text: 'Does NovaFit work with existing gym memberships or is it standalone?', reply: 'Great question Coach Sarah! NovaFit works alongside any gym — think of it as your AI coach, not a replacement. Free trial at novafit.app 🎯', priority: 'medium' },
  ];
  const sentColors: Record<string, string> = { positive: 'var(--color-success)', negative: 'var(--color-error)', neutral: 'var(--color-info)' };

  return (
    <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
      {comments.map((c, i) => (
        <div key={i} style={{ padding: '0.875rem', background: 'var(--surface)', border: '1px solid var(--surface-border)', borderRadius: 'var(--radius-md)', borderLeft: `3px solid ${sentColors[c.sentiment]}` }}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-primary)' }}>@{c.author}</span>
            <span style={{ fontSize: '0.68rem', padding: '0.1rem 0.4rem', borderRadius: 999, background: `${sentColors[c.sentiment]}15`, color: sentColors[c.sentiment], fontWeight: 700 }}>{c.sentiment}</span>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{c.intent}</span>
            {c.priority === 'critical' && <span style={{ fontSize: '0.68rem', padding: '0.1rem 0.4rem', borderRadius: 999, background: 'var(--color-error-bg)', color: 'var(--color-error)', fontWeight: 700, marginLeft: 'auto' }}>⚠ Approval Required</span>}
          </div>
          <div style={{ fontSize: '0.775rem', color: 'var(--text-secondary)', marginBottom: 8 }}>&quot;{c.text}&quot;</div>
          <div style={{ padding: '0.5rem 0.625rem', background: 'var(--background-secondary)', borderRadius: 6, fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 8, border: '1px solid var(--surface-border)' }}>
            <span style={{ color: 'var(--text-brand)', fontWeight: 700, marginRight: 6 }}>AI Reply:</span>{c.reply}
          </div>
          {replyStatuses[i] === 'pending' ? (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn-primary" style={{ flex: 1, justifyContent: 'center', fontSize: '0.72rem', padding: '0.3rem' }} onClick={() => setReplyStatuses(s => ({ ...s, [i]: 'approved' }))}>
                <CheckCircle2 size={11} /> Approve & Send
              </button>
              <button className="btn-ghost" style={{ padding: '0.3rem 0.625rem', fontSize: '0.72rem' }} onClick={() => setReplyStatuses(s => ({ ...s, [i]: 'rejected' }))}>
                <X size={11} /> Skip
              </button>
            </div>
          ) : (
            <div style={{ fontSize: '0.72rem', color: replyStatuses[i] === 'approved' ? 'var(--color-success)' : 'var(--text-muted)', padding: '0.3rem 0', fontWeight: 700 }}>
              {replyStatuses[i] === 'approved' ? '✓ Reply sent' : '✗ Skipped'}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function StepAnalytics() {
  const bars = [
    { label: 'Reels', eng: 82, saves: 84, color: '#6366f1' },
    { label: 'Carousels', eng: 71, saves: 90, color: '#8b5cf6' },
    { label: 'Stories', eng: 48, saves: 20, color: '#22d3ee' },
    { label: 'Images', eng: 28, saves: 22, color: '#f59e0b' },
    { label: 'Articles', eng: 64, saves: 62, color: '#10b981' },
  ];
  return (
    <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>CONTENT TYPE PERFORMANCE (30 DAYS)</div>
      {bars.map((b) => (
        <div key={b.label}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.775rem', marginBottom: 4 }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{b.label}</span>
            <span style={{ color: b.label === 'Reels' ? 'var(--color-success)' : 'var(--text-muted)', fontWeight: 700 }}>{b.eng}% eng.</span>
          </div>
          <div style={{ height: 8, background: 'var(--surface-elevated)', borderRadius: 999, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${b.eng}%`, background: b.color, borderRadius: 999, transition: 'width 1s ease' }} />
          </div>
        </div>
      ))}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.5rem' }}>
        {[
          { title: 'Reels 2.1× Better', desc: 'Educational content outperforms promotional by 2.1×', color: 'var(--color-success)' },
          { title: 'Peak Time Opportunity', desc: '7am + 7pm posts get 1.4× more engagement than midday', color: 'var(--brand-primary)' },
        ].map((ins) => (
          <div key={ins.title} style={{ padding: '0.75rem', background: 'var(--surface)', border: `1px solid ${ins.color}30`, borderLeft: `3px solid ${ins.color}`, borderRadius: 8 }}>
            <div style={{ fontSize: '0.775rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{ins.title}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{ins.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StepLearning() {
  const [applied, setApplied] = useState(false);
  const adjustments = [
    { type: 'increase', label: 'Educational Reels', by: '+40%', reason: '2.1× engagement vs benchmark', color: 'var(--color-success)' },
    { type: 'increase', label: 'Carousel Posts', by: '+20%', reason: 'Highest saves rate (12.4%)', color: 'var(--color-success)' },
    { type: 'decrease', label: 'Static Images', by: '−30%', reason: '57% below engagement average', color: 'var(--color-error)' },
    { type: 'new', label: 'Behind-the-Scenes Stories', by: 'NEW', reason: 'High authenticity engagement in fitness niche', color: 'var(--brand-primary)' },
  ];

  return (
    <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
      <div style={{ padding: '0.875rem', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
        <strong style={{ color: 'var(--text-brand)', display: 'block', marginBottom: 4 }}>Key Finding</strong>
        Educational Reels outperformed all other content types by <strong style={{ color: 'var(--color-success)' }}>2.1×</strong>. BrandPilot is adjusting your next campaign strategy automatically.
      </div>
      {adjustments.map((adj) => (
        <div key={adj.label} style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '0.75rem', background: 'var(--surface)', border: '1px solid var(--surface-border)', borderRadius: 'var(--radius-md)' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 900, color: adj.color, minWidth: 48, textAlign: 'right' }}>{adj.by}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>{adj.label}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{adj.reason}</div>
          </div>
        </div>
      ))}
      <button
        className={applied ? '' : 'btn-primary'}
        onClick={() => setApplied(true)}
        disabled={applied}
        style={{
          width: '100%',
          justifyContent: 'center',
          padding: '0.75rem',
          background: applied ? 'var(--color-success-bg)' : undefined,
          border: applied ? '1px solid rgba(16,185,129,0.3)' : undefined,
          color: applied ? 'var(--color-success)' : undefined,
          fontSize: '0.85rem',
          fontWeight: 700,
          borderRadius: 'var(--radius-md)',
          cursor: applied ? 'default' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}
      >
        <CheckCircle2 size={15} />
        {applied ? 'Strategy Applied to Next Campaign!' : 'Apply Strategy to Next Campaign'}
      </button>
    </div>
  );
}

// ─── Step registry ───────────────────────────────────────────────────────────

const STEPS: DemoStepDef[] = [
  { id: 1, title: 'Performance Dashboard', subtitle: 'See all your metrics at a glance', description: 'Your command center. Real-time KPIs across all platforms — followers, reach, engagement rate, saves, clicks, and impressions. Everything in one view.', icon: BarChart3, color: '#6366f1', duration: 0, component: StepDashboard },
  { id: 2, title: 'Brand Brain', subtitle: 'The AI\'s long-term memory', description: 'Before generating anything, the AI loads your Brand Brain — a knowledge base containing your voice, personality, products, content pillars, and forbidden words. Every post references this.', icon: Brain, color: '#8b5cf6', duration: 0, component: StepBrandBrain },
  { id: 3, title: 'Campaign Goal Input', subtitle: 'Tell the AI what you want', description: 'Type your campaign goal in plain English. The AI understands intent, extracts objectives, identifies the target audience, and selects the right platforms automatically.', icon: Target, color: '#22d3ee', duration: 0, component: StepAgentGoal },
  { id: 4, title: 'AI Agent Pipeline', subtitle: '8 agents working simultaneously', description: 'Watch 8 specialized agents run in sequence: Brand → Strategy → Content → Score → Schedule → Review. Each streams its reasoning in real time.', icon: Zap, color: '#f59e0b', duration: 0, component: StepPipeline },
  { id: 5, title: 'Generated & Scored Posts', subtitle: 'Human-in-the-loop approval', description: 'The AI generated 9 platform-specific posts, each scored 0-100 across 6 dimensions. You approve, edit, or reject. Nothing publishes without your sign-off.', icon: Star, color: '#10b981', duration: 0, component: StepResults },
  { id: 6, title: 'Content Calendar', subtitle: 'AI-optimized posting times', description: 'The Scheduling Agent placed every post at the optimal time based on your audience\'s historical engagement patterns. Tuesday 7am for Instagram. Wednesday 8am for LinkedIn.', icon: Calendar, color: '#ec4899', duration: 0, component: StepCalendar },
  { id: 7, title: 'Engagement Analysis', subtitle: 'AI reads and replies to comments', description: 'The AI classified every comment by sentiment, intent, and priority — then drafted a reply. Negative comments require your approval before sending. Full control.', icon: MessageCircle, color: '#6366f1', duration: 0, component: StepEngagement },
  { id: 8, title: 'Analytics & Insights', subtitle: 'Know what\'s actually working', description: 'BrandPilot surfaces actionable insights: Educational Reels get 2.1× more engagement than static images. Peak posting times are 7am and 7pm. Data-driven, not guesswork.', icon: BarChart3, color: '#8b5cf6', duration: 0, component: StepAnalytics },
  { id: 9, title: 'Learning Loop', subtitle: 'Gets smarter every campaign', description: 'After each campaign, the Learning Agent compares results against benchmarks and adjusts your strategy for next time. BrandPilot compounds its intelligence with every post.', icon: TrendingUp, color: '#22d3ee', duration: 0, component: StepLearning },
];

// ─── Main Demo Page ──────────────────────────────────────────────────────────

export default function DemoPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const autoRef = useRef<NodeJS.Timeout | null>(null);
  const current = STEPS[step];
  const Icon = current.icon;

  const goTo = useCallback((idx: number) => {
    setStep(Math.max(0, Math.min(STEPS.length - 1, idx)));
  }, []);

  const next = useCallback(() => goTo(step + 1), [step, goTo]);
  const prev = useCallback(() => goTo(step - 1), [step, goTo]);

  // Auto-play
  useEffect(() => {
    if (isAutoPlaying) {
      autoRef.current = setTimeout(() => {
        if (step < STEPS.length - 1) {
          setStep((s) => s + 1);
        } else {
          setIsAutoPlaying(false);
        }
      }, 6000);
    }
    return () => { if (autoRef.current) clearTimeout(autoRef.current); };
  }, [isAutoPlaying, step]);

  const StepComponent = current.component;

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--background)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <header
        style={{
          padding: '1rem 2rem',
          borderBottom: '1px solid var(--surface-border)',
          background: 'rgba(7,8,13,0.95)',
          backdropFilter: 'blur(16px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: 32, height: 32, borderRadius: '10px', background: 'var(--brand-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={16} color="white" />
            </div>
            <span style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)' }}>BrandPilot AI</span>
          </div>
          <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: 999, background: 'rgba(99,102,241,0.15)', color: 'var(--text-brand)', fontWeight: 700 }}>
            ▶ INTERACTIVE DEMO
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            className="btn-ghost"
            style={{ fontSize: '0.8rem', padding: '0.4rem 0.875rem' }}
          >
            {isAutoPlaying ? <><Pause size={13} /> Pause</> : <><Play size={13} /> Auto-Play</>}
          </button>
          <button
            onClick={() => { setStep(0); setIsAutoPlaying(false); }}
            className="btn-ghost"
            style={{ fontSize: '0.8rem', padding: '0.4rem 0.875rem' }}
          >
            <RotateCcw size={13} /> Restart
          </button>
          <button
            onClick={() => router.push('/dashboard')}
            className="btn-primary"
            style={{ fontSize: '0.8rem', padding: '0.4rem 0.875rem' }}
          >
            <Zap size={13} /> Open App
          </button>
        </div>
      </header>

      {/* Progress Bar */}
      <div style={{ height: 3, background: 'var(--surface-elevated)' }}>
        <div style={{ height: '100%', background: 'linear-gradient(90deg, #6366f1, #8b5cf6, #22d3ee)', width: `${((step + 1) / STEPS.length) * 100}%`, transition: 'width 0.4s ease' }} />
      </div>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Step List Sidebar */}
        <aside
          style={{
            width: 240,
            borderRight: '1px solid var(--surface-border)',
            padding: '1.25rem 0',
            background: 'rgba(7,8,13,0.6)',
            overflowY: 'auto',
            flexShrink: 0,
          }}
        >
          {STEPS.map((s, i) => {
            const SIcon = s.icon;
            const done = i < step;
            const active = i === step;
            return (
              <button
                key={s.id}
                onClick={() => goTo(i)}
                style={{
                  width: '100%',
                  padding: '0.75rem 1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  background: active ? `${s.color}12` : 'transparent',
                  border: 'none',
                  borderLeft: `3px solid ${active ? s.color : done ? 'var(--color-success)' : 'transparent'}`,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s',
                }}
              >
                <div style={{
                  width: 30,
                  height: 30,
                  borderRadius: '8px',
                  background: active ? `${s.color}20` : done ? 'var(--color-success-bg)' : 'var(--surface)',
                  border: `1px solid ${active ? s.color + '40' : done ? 'rgba(16,185,129,0.3)' : 'var(--surface-border)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {done
                    ? <CheckCircle2 size={14} color="var(--color-success)" />
                    : <SIcon size={14} color={active ? s.color : 'var(--text-muted)'} />
                  }
                </div>
                <div>
                  <div style={{ fontSize: '0.775rem', fontWeight: 700, color: active ? 'var(--text-primary)' : done ? 'var(--color-success)' : 'var(--text-muted)', lineHeight: 1.2 }}>
                    {s.title}
                  </div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 2 }}>Step {i + 1}</div>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Main Content */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', overflow: 'hidden' }}>

            {/* Left: Step Explanation */}
            <div
              style={{
                padding: '2.5rem',
                borderRight: '1px solid var(--surface-border)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                background: `radial-gradient(ellipse at 20% 50%, ${current.color}08 0%, transparent 60%)`,
                overflowY: 'auto',
              }}
            >
              <div className="animate-fade-in" key={step}>
                {/* Step badge */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.5rem' }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: '16px',
                      background: `${current.color}18`,
                      border: `1px solid ${current.color}30`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={24} color={current.color} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.7rem', fontWeight: 800, color: current.color, letterSpacing: '0.06em', display: 'block', marginBottom: 2 }}>
                      STEP {step + 1} OF {STEPS.length}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                      {isAutoPlaying ? '⏵ Auto-playing...' : 'Interactive'}
                    </span>
                  </div>
                </div>

                <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 0.5rem 0', lineHeight: 1.2 }}>
                  {current.title}
                </h2>
                <p style={{ fontSize: '0.95rem', color: current.color, fontWeight: 600, margin: '0 0 1.25rem 0' }}>
                  {current.subtitle}
                </p>
                <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                  {current.description}
                </p>

                {/* Auto-play progress */}
                {isAutoPlaying && (
                  <div style={{ marginTop: '1.5rem' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 6 }}>Auto-advancing in 6s...</div>
                    <div style={{ height: 3, background: 'var(--surface-elevated)', borderRadius: 999, overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          background: current.color,
                          borderRadius: 999,
                          animation: 'countdown 6s linear forwards',
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Live Component */}
            <div style={{ overflowY: 'auto', background: 'var(--background-secondary)' }}>
              <div className="animate-fade-in" key={`component-${step}`} style={{ minHeight: '100%' }}>
                <StepComponent />
              </div>
            </div>
          </div>

          {/* Footer Nav */}
          <footer
            style={{
              padding: '1rem 2rem',
              borderTop: '1px solid var(--surface-border)',
              background: 'rgba(7,8,13,0.8)',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
            }}
          >
            <button onClick={prev} disabled={step === 0} className="btn-ghost" style={{ opacity: step === 0 ? 0.3 : 1, padding: '0.5rem 1.25rem' }}>
              <ChevronLeft size={16} /> Previous
            </button>

            {/* Dots */}
            <div style={{ flex: 1, display: 'flex', gap: '0.375rem', justifyContent: 'center' }}>
              {STEPS.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => goTo(i)}
                  style={{
                    width: i === step ? 28 : 8,
                    height: 8,
                    borderRadius: 999,
                    background: i < step ? 'var(--color-success)' : i === step ? current.color : 'rgba(255,255,255,0.12)',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                    transition: 'all 0.3s ease',
                  }}
                />
              ))}
            </div>

            {step === STEPS.length - 1 ? (
              <button onClick={() => router.push('/dashboard')} className="btn-primary" style={{ padding: '0.5rem 1.5rem' }}>
                <Zap size={15} /> Open BrandPilot AI
              </button>
            ) : (
              <button onClick={next} className="btn-primary" style={{ padding: '0.5rem 1.5rem' }}>
                Next <ChevronRight size={16} />
              </button>
            )}
          </footer>
        </main>
      </div>

      <style jsx>{`
        @keyframes countdown {
          from { width: 0% }
          to { width: 100% }
        }
      `}</style>
    </div>
  );
}
