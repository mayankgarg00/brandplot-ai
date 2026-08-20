'use client';

import { useState, useEffect } from 'react';
import { X, CheckCircle2, Link2, Loader2, Camera, Briefcase, MessageSquare } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase/client';

interface ConnectPlatformsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ConnectPlatformsModal({ isOpen, onClose }: ConnectPlatformsModalProps) {
  const [connections, setConnections] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    
    async function fetchConnections() {
      try {
        const sb = getSupabaseClient();
        if (!sb) {
          // Mock for demo mode
          setConnections(['instagram']);
          setLoading(false);
          return;
        }
        const { data } = await sb.from('social_connections').select('platform');
        if (data) {
          setConnections(data.map(d => d.platform));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchConnections();
  }, [isOpen]);

  if (!isOpen) return null;

  const platforms = [
    { id: 'instagram', name: 'Instagram', icon: Camera, color: '#E1306C' },
    { id: 'linkedin', name: 'LinkedIn', icon: Briefcase, color: '#0A66C2' },
    { id: 'x', name: 'X (Twitter)', icon: MessageSquare, color: '#1DA1F2' },
  ];

  const handleConnect = (platform: string) => {
    window.location.href = `/api/auth/${platform}`;
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0, 0, 0, 0.65)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      padding: 24,
      animation: 'fadeIn 0.2s ease'
    }}>
      <div className="card" style={{
        width: '100%', maxWidth: 460, position: 'relative',
        background: 'rgba(18, 18, 24, 0.85)',
        boxShadow: '0 24px 48px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.08)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        padding: 24,
      }}>
        <button 
          onClick={onClose}
          style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', transition: 'color 0.2s' }}
          onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-1)'}
          onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-3)'}
        >
          <X size={20} />
        </button>
        
        <div style={{ marginBottom: 28, display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, rgba(224, 93, 0, 0.2), rgba(224, 93, 0, 0.05))', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(224, 93, 0, 0.3)', boxShadow: '0 4px 12px rgba(224, 93, 0, 0.1)' }}>
            <Link2 size={20} color="var(--brand-400)" />
          </div>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-1)', margin: 0, letterSpacing: '-0.02em' }}>Connect Platforms</h2>
            <p style={{ fontSize: 13, color: 'var(--text-3)', margin: '4px 0 0 0' }}>Link your brand's social accounts to activate AI.</p>
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0', color: 'var(--text-3)' }}>
            <Loader2 size={24} className="animate-spin" />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {platforms.map(p => {
              const isConnected = connections.includes(p.id);
              const Icon = p.icon;
              return (
                <div key={p.id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '16px 20px',
                  borderRadius: 12,
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  transition: 'all 0.2s',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.02)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
                }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: `color-mix(in srgb, ${p.color} 15%, transparent)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon size={16} color={p.color} />
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-1)' }}>{p.name}</span>
                  </div>
                  
                  {isConnected ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: 'var(--green)' }}>
                      <CheckCircle2 size={14} /> Connected
                    </div>
                  ) : (
                    <button 
                      onClick={() => handleConnect(p.id)}
                      className="btn-primary" 
                      style={{ fontSize: 12, padding: '6px 14px', borderRadius: 8 }}
                    >
                      Connect
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
