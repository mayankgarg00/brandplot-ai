'use client';

import { useState, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import {
  Key, Database, Share2, Info, CheckCircle2, AlertCircle,
  Loader2, RefreshCw, ExternalLink, Copy, X, Settings,
} from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase/client';

interface AuthStatus {
  instagram: boolean;
  linkedin: boolean;
  x: boolean;
  supabase: boolean;
  gemini: boolean;
}

interface PlatformDef {
  id: keyof Omit<AuthStatus, 'supabase' | 'gemini'>;
  label: string;
  color: string;
  bg: string;
  border: string;
  icon: string;
  scopes: string;
  docsUrl: string;
  devPortalUrl: string;
  envVars: string[];
  redirectUri: string;
}

const PLATFORMS: PlatformDef[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    color: '#E1306C',
    bg: 'rgba(225,48,108,0.08)',
    border: 'rgba(225,48,108,0.25)',
    icon: '📸',
    scopes: 'Publish posts · Read comments · View analytics',
    docsUrl: 'https://developers.facebook.com/docs/instagram-api',
    devPortalUrl: 'https://developers.facebook.com/apps/',
    envVars: ['INSTAGRAM_CLIENT_ID', 'INSTAGRAM_CLIENT_SECRET'],
    redirectUri: '/api/auth/instagram/callback',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    color: '#0A66C2',
    bg: 'rgba(10,102,194,0.08)',
    border: 'rgba(10,102,194,0.25)',
    icon: '💼',
    scopes: 'Publish posts · View analytics',
    docsUrl: 'https://developer.linkedin.com',
    devPortalUrl: 'https://www.linkedin.com/developers/apps/new',
    envVars: ['LINKEDIN_CLIENT_ID', 'LINKEDIN_CLIENT_SECRET'],
    redirectUri: '/api/auth/linkedin/callback',
  },
  {
    id: 'x',
    label: 'X (Twitter)',
    color: '#a8b3cf',
    bg: 'rgba(168,179,207,0.08)',
    border: 'rgba(168,179,207,0.2)',
    icon: '𝕏',
    scopes: 'Post tweets · Read replies · View metrics',
    docsUrl: 'https://developer.twitter.com/en/docs/twitter-api',
    devPortalUrl: 'https://developer.twitter.com/en/portal/projects-and-apps',
    envVars: ['X_CLIENT_ID', 'X_CLIENT_SECRET'],
    redirectUri: '/api/auth/x/callback',
  },
];

const ERROR_MESSAGES: Record<string, { title: string; detail: string }> = {
  instagram_not_configured: {
    title: 'Instagram not configured',
    detail: 'Add INSTAGRAM_CLIENT_ID and INSTAGRAM_CLIENT_SECRET to your .env.local file first.',
  },
  linkedin_not_configured: {
    title: 'LinkedIn not configured',
    detail: 'Add LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET to your .env.local file first.',
  },
  x_not_configured: {
    title: 'X not configured',
    detail: 'Add X_CLIENT_ID and X_CLIENT_SECRET to your .env.local file first.',
  },
  instagram_auth_denied: { title: 'Instagram auth denied', detail: 'You cancelled the Instagram login. Try again.' },
  linkedin_denied: { title: 'LinkedIn auth denied', detail: 'You cancelled the LinkedIn login. Try again.' },
  instagram_token_exchange: { title: 'Instagram token error', detail: 'Failed to exchange auth code. Check your client secret.' },
  linkedin_token: { title: 'LinkedIn token error', detail: 'Failed to exchange auth code. Check your client secret.' },
  x_invalid_state: { title: 'X auth state mismatch', detail: 'Session expired or request tampered. Try again.' },
  x_token: { title: 'X token error', detail: 'Failed to get X access token. Check your credentials.' },
};

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      onClick={copy}
      title="Copy"
      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px 4px', borderRadius: 4 }}
    >
      {copied ? <CheckCircle2 size={12} color="var(--color-success)" /> : <Copy size={12} />}
    </button>
  );
}

export default function SettingsPage() {
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState<string | null>(null);
  const [error, setError] = useState<{ title: string; detail: string } | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [expandedPlatform, setExpandedPlatform] = useState<string | null>(null);

  useEffect(() => {
    // Parse URL params for OAuth callbacks
    const params = new URLSearchParams(window.location.search);
    const connectedParam = params.get('connected');
    const errorParam = params.get('error');

    if (connectedParam) {
      setConnected(connectedParam);
      window.history.replaceState({}, '', '/settings');
    }
    if (errorParam && ERROR_MESSAGES[errorParam]) {
      setError(ERROR_MESSAGES[errorParam]);
      window.history.replaceState({}, '', '/settings');
    }

    // Fetch real credential status from server
    fetch('/api/auth/status')
      .then((r) => r.json())
      .then((data: AuthStatus) => setAuthStatus(data))
      .catch(() => setAuthStatus({ instagram: false, linkedin: false, x: false, supabase: false, gemini: false }))
      .finally(() => setLoading(false));
  }, []);

  const handleConnect = (platform: string, isConfigured: boolean) => {
    if (!isConfigured) {
      setExpandedPlatform(expandedPlatform === platform ? null : platform);
      return;
    }
    window.location.href = `/api/auth/${platform}`;
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      await fetch('/api/sync/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brandId: 'demo' }),
      });
      setLastSync(new Date().toLocaleTimeString());
    } finally {
      setSyncing(false);
    }
  };

  const appUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  return (
    <DashboardShell
      title="Settings"
      description="Connect social platforms, manage API keys, and configure your workspace"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 760 }}>

        {/* ── Error banner ─────────────────────────────────────── */}
        {error && (
          <div style={{ padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', background: 'var(--color-error-bg)', border: '1px solid rgba(239,68,68,0.3)', display: 'flex', gap: '0.875rem', alignItems: 'flex-start' }}>
            <AlertCircle size={18} color="var(--color-error)" style={{ flexShrink: 0, marginTop: 1 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', marginBottom: 3 }}>{error.title}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{error.detail}</div>
            </div>
            <button onClick={() => setError(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
              <X size={15} />
            </button>
          </div>
        )}

        {/* ── Success banner ───────────────────────────────────── */}
        {connected && (
          <div style={{ padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', background: 'var(--color-success-bg)', border: '1px solid rgba(16,185,129,0.3)', display: 'flex', gap: '0.875rem', alignItems: 'center' }}>
            <CheckCircle2 size={18} color="var(--color-success)" />
            <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--color-success)' }}>
              {connected.charAt(0).toUpperCase() + connected.slice(1)} connected successfully! Real-time data is now active.
            </div>
            <button onClick={() => setConnected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', marginLeft: 'auto' }}>
              <X size={15} />
            </button>
          </div>
        )}

        {/* ── System Status ────────────────────────────────────── */}
        <section className="card" style={{ padding: '1.25rem 1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
            <Settings size={17} color="var(--brand-primary)" />
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>System Status</h2>
            {isSupabaseConfigured && (
              <button onClick={handleSync} disabled={syncing} className="btn-ghost" style={{ marginLeft: 'auto', fontSize: '0.72rem', padding: '0.3rem 0.75rem' }}>
                {syncing ? <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> : <RefreshCw size={12} />}
                {syncing ? 'Syncing...' : 'Sync Now'}
              </button>
            )}
          </div>
          {lastSync && <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>Last sync: {lastSync}</div>}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem' }}>
            {loading ? (
              <div style={{ gridColumn: '1/-1', display: 'flex', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> Checking credentials...
              </div>
            ) : (
              [
                { label: 'Gemini AI', ok: authStatus?.gemini, detail: authStatus?.gemini ? 'Connected — AI generation live' : 'Add GEMINI_API_KEY' },
                { label: 'Supabase', ok: authStatus?.supabase, detail: authStatus?.supabase ? 'Connected — Realtime active' : 'Add SUPABASE_URL + keys' },
                { label: 'Instagram', ok: authStatus?.instagram, detail: authStatus?.instagram ? 'Credentials set' : 'Add INSTAGRAM_CLIENT_ID' },
                { label: 'LinkedIn', ok: authStatus?.linkedin, detail: authStatus?.linkedin ? 'Credentials set' : 'Add LINKEDIN_CLIENT_ID' },
                { label: 'X (Twitter)', ok: authStatus?.x, detail: authStatus?.x ? 'Credentials set' : 'Add X_CLIENT_ID' },
              ].map(({ label, ok, detail }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0.625rem 0.75rem', borderRadius: 8, background: 'var(--background-secondary)', border: '1px solid var(--surface-border)' }}>
                  {ok
                    ? <CheckCircle2 size={14} color="var(--color-success)" />
                    : <AlertCircle size={14} color="var(--color-warning)" />
                  }
                  <div>
                    <div style={{ fontSize: '0.775rem', fontWeight: 700, color: 'var(--text-primary)' }}>{label}</div>
                    <div style={{ fontSize: '0.68rem', color: ok ? 'var(--color-success)' : 'var(--text-muted)' }}>{detail}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* ── Social Platform Connections ──────────────────────── */}
        <section className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.5rem' }}>
            <Share2 size={17} color="var(--brand-primary)" />
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Platform Connections</h2>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem', lineHeight: 1.6 }}>
            Connect your social accounts to publish content and receive real-time analytics and comments.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {PLATFORMS.map((p) => {
              const isConfigured = authStatus?.[p.id] ?? false;
              const isExpanded = expandedPlatform === p.id;

              return (
                <div key={p.id}>
                  <div style={{
                    padding: '1rem 1.125rem',
                    borderRadius: isExpanded ? 'var(--radius-md) var(--radius-md) 0 0' : 'var(--radius-md)',
                    background: isConfigured ? p.bg : 'var(--background-secondary)',
                    borderTop: `1px solid ${isConfigured ? p.border : isExpanded ? 'rgba(99,102,241,0.3)' : 'var(--surface-border)'}`,
                    borderLeft: `1px solid ${isConfigured ? p.border : isExpanded ? 'rgba(99,102,241,0.3)' : 'var(--surface-border)'}`,
                    borderRight: `1px solid ${isConfigured ? p.border : isExpanded ? 'rgba(99,102,241,0.3)' : 'var(--surface-border)'}`,
                    borderBottom: isExpanded ? 'none' : `1px solid ${isConfigured ? p.border : 'var(--surface-border)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.875rem',
                    transition: 'all 0.2s',
                  }}>
                    <span style={{ fontSize: '1.375rem', lineHeight: 1 }}>{p.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{p.label}</span>
                        {isConfigured
                          ? <span style={{ fontSize: '0.62rem', padding: '0.1rem 0.4rem', borderRadius: 999, background: 'rgba(16,185,129,0.12)', color: 'var(--color-success)', fontWeight: 800 }}>✓ CREDENTIALS SET</span>
                          : <span style={{ fontSize: '0.62rem', padding: '0.1rem 0.4rem', borderRadius: 999, background: 'rgba(245,158,11,0.12)', color: 'var(--color-warning)', fontWeight: 800 }}>⚠ NEEDS SETUP</span>
                        }
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>{p.scopes}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <a href={p.docsUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)', display: 'flex' }} title="API docs">
                        <ExternalLink size={12} />
                      </a>
                      <button
                        onClick={() => handleConnect(p.id, isConfigured)}
                        className={isConfigured ? 'btn-primary' : 'btn-ghost'}
                        style={{
                          fontSize: '0.775rem',
                          padding: '0.375rem 0.875rem',
                          background: isConfigured ? p.color : undefined,
                          border: isConfigured ? 'none' : `1px solid ${isExpanded ? 'rgba(99,102,241,0.5)' : 'var(--surface-border)'}`,
                          color: isConfigured ? '#fff' : isExpanded ? 'var(--text-brand)' : 'var(--text-secondary)',
                        }}
                      >
                        {isConfigured ? 'Connect Account' : isExpanded ? 'Hide Setup' : 'Setup Guide'}
                      </button>
                    </div>
                  </div>

                  {/* Expanded setup instructions */}
                  {isExpanded && (
                    <div style={{
                      padding: '1.25rem',
                      border: '1px solid rgba(99,102,241,0.3)',
                      borderTop: '1px solid rgba(99,102,241,0.1)',
                      borderRadius: '0 0 var(--radius-md) var(--radius-md)',
                      background: 'rgba(99,102,241,0.04)',
                    }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.875rem' }}>
                        3 steps to connect {p.label}:
                      </div>

                      {/* Step 1 */}
                      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.875rem' }}>
                        <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 800, color: 'var(--brand-primary)', flexShrink: 0, marginTop: 2 }}>1</div>
                        <div>
                          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>Create a developer app</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                            <a href={p.devPortalUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-brand)', textDecoration: 'underline' }}>
                              Open {p.label} Developer Portal →
                            </a>
                          </div>
                        </div>
                      </div>

                      {/* Step 2 */}
                      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.875rem' }}>
                        <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 800, color: 'var(--brand-primary)', flexShrink: 0, marginTop: 2 }}>2</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Add this redirect URI to your app:</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.625rem', background: 'var(--surface)', border: '1px solid var(--surface-border)', borderRadius: 6, fontFamily: 'monospace', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                            <span style={{ flex: 1 }}>{appUrl}{p.redirectUri}</span>
                            <CopyButton text={`${appUrl}${p.redirectUri}`} />
                          </div>
                        </div>
                      </div>

                      {/* Step 3 */}
                      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
                        <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 800, color: 'var(--brand-primary)', flexShrink: 0, marginTop: 2 }}>3</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Add to <code style={{ background: 'var(--surface)', padding: '1px 4px', borderRadius: 3 }}>.env.local</code> and restart:</div>
                          <div style={{ background: 'var(--surface)', border: '1px solid var(--surface-border)', borderRadius: 8, padding: '0.625rem 0.75rem', fontFamily: 'monospace', fontSize: '0.72rem', lineHeight: 1.8 }}>
                            {p.envVars.map((v) => (
                              <div key={v} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                <span style={{ color: '#22d3ee' }}>{v}</span>
                                <span style={{ color: 'var(--text-muted)' }}>=your-value-here</span>
                                <CopyButton text={`${v}=`} />
                              </div>
                            ))}
                          </div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--color-warning)', marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <AlertCircle size={11} /> Restart the dev server after editing .env.local
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ── API Keys ─────────────────────────────────────────── */}
        <section className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
            <Key size={17} color="var(--brand-primary)" />
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Required API Keys</h2>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem', lineHeight: 1.6 }}>
            All keys go in <code style={{ background: 'var(--surface)', padding: '1px 5px', borderRadius: 3, fontSize: '0.8rem' }}>.env.local</code> at the project root. Restart the dev server after any changes.
          </p>
          {[
            { label: 'Gemini API Key', env: 'GEMINI_API_KEY', ok: authStatus?.gemini, link: 'https://aistudio.google.com/app/apikey', linkLabel: 'Get key →' },
            { label: 'Supabase Project URL', env: 'NEXT_PUBLIC_SUPABASE_URL', ok: authStatus?.supabase, link: 'https://supabase.com/dashboard', linkLabel: 'Supabase dashboard →' },
            { label: 'Supabase Anon Key', env: 'NEXT_PUBLIC_SUPABASE_ANON_KEY', ok: authStatus?.supabase, link: null, linkLabel: '' },
            { label: 'Supabase Service Role Key', env: 'SUPABASE_SERVICE_ROLE_KEY', ok: authStatus?.supabase, link: null, linkLabel: '' },
          ].map((field) => (
            <div key={field.env} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem 0.875rem', marginBottom: '0.5rem', background: 'var(--background-secondary)', border: `1px solid ${field.ok ? 'rgba(16,185,129,0.2)' : 'var(--surface-border)'}`, borderRadius: 8 }}>
              {field.ok
                ? <CheckCircle2 size={14} color="var(--color-success)" style={{ flexShrink: 0 }} />
                : <AlertCircle size={14} color="var(--color-warning)" style={{ flexShrink: 0 }} />
              }
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.775rem', fontWeight: 600, color: 'var(--text-primary)' }}>{field.label}</div>
                <code style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{field.env}</code>
              </div>
              {field.link && (
                <a href={field.link} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.72rem', color: 'var(--text-brand)', textDecoration: 'none', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 3 }}>
                  {field.linkLabel} <ExternalLink size={10} />
                </a>
              )}
            </div>
          ))}
        </section>

        {/* ── Supabase Schema ──────────────────────────────────── */}
        <section className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.875rem' }}>
            <Database size={17} color="var(--brand-primary)" />
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Database Setup</h2>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '1rem' }}>
            After connecting Supabase, run the schema once in your <strong>Supabase SQL Editor</strong> to create all tables and enable realtime subscriptions.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ fontSize: '0.8rem', textDecoration: 'none', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <ExternalLink size={13} /> Open SQL Editor
            </a>
            <a href="/api/schema" target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ fontSize: '0.8rem', textDecoration: 'none', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <Database size={13} /> Download Schema SQL
            </a>
          </div>
        </section>

        {/* ── Info box ─────────────────────────────────────────── */}
        <div style={{ padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.2)', display: 'flex', gap: '0.75rem' }}>
          <Info size={16} color="var(--text-brand)" style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            <strong style={{ color: 'var(--text-brand)' }}>No credentials? No problem.</strong> BrandPilot runs in Demo Mode automatically — all AI features work with the included NovaFit sample data. Add credentials whenever you&apos;re ready to go live.
          </div>
        </div>

      </div>

      <style jsx>{`
        @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
      `}</style>
    </DashboardShell>
  );
}
