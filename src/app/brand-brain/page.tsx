'use client';

import { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { DEMO_BRAND } from '@/lib/demo/seed-data';
import { Brain, Sparkles, Save, X } from 'lucide-react';
import type { BrandBrain } from '@/lib/types';

type TagFieldKey = 'tone' | 'personality' | 'values' | 'products' | 'services' | 'goals' | 'content_pillars' | 'preferred_vocabulary' | 'forbidden_vocabulary';

function TagInput({
  label,
  tags,
  onAdd,
  onRemove,
  color = 'var(--brand-primary)',
}: {
  label: string;
  tags: string[];
  onAdd: (tag: string) => void;
  onRemove: (tag: string) => void;
  color?: string;
}) {
  const [input, setInput] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && input.trim()) {
      onAdd(input.trim());
      setInput('');
    }
  };

  return (
    <div>
      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
        {label}
      </label>
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--surface-border)',
          borderRadius: 'var(--radius-md)',
          padding: '0.5rem',
          minHeight: 48,
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.375rem',
        }}
      >
        {tags.map((tag) => (
          <span
            key={tag}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '0.2rem 0.5rem 0.2rem 0.625rem',
              borderRadius: '999px',
              background: `${color}18`,
              color: color,
              fontSize: '0.775rem',
              fontWeight: 600,
              border: `1px solid ${color}30`,
            }}
          >
            {tag}
            <button
              onClick={() => onRemove(tag)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color, opacity: 0.7, padding: 0, display: 'flex' }}
            >
              <X size={11} />
            </button>
          </span>
        ))}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type and press Enter..."
          style={{
            background: 'none',
            border: 'none',
            outline: 'none',
            color: 'var(--text-primary)',
            fontSize: '0.8rem',
            minWidth: 120,
            flex: 1,
            padding: '0.2rem 0.375rem',
          }}
        />
      </div>
    </div>
  );
}

export default function BrandBrainPage() {
  const [brand, setBrand] = useState<BrandBrain>({ ...DEMO_BRAND });
  const [saved, setSaved] = useState(false);
  const [generating, setGenerating] = useState(false);

  const updateField = (field: keyof BrandBrain, value: string) => {
    setBrand((prev) => ({ ...prev, [field]: value }));
  };

  const addTag = (field: TagFieldKey, tag: string) => {
    setBrand((prev) => ({
      ...prev,
      [field]: [...(prev[field] as string[]), tag],
    }));
  };

  const removeTag = (field: TagFieldKey, tag: string) => {
    setBrand((prev) => ({
      ...prev,
      [field]: (prev[field] as string[]).filter((t) => t !== tag),
    }));
  };

  const handleSave = async () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleGenerateSummary = async () => {
    setGenerating(true);
    // Simulate AI generation
    await new Promise((r) => setTimeout(r, 2000));
    setBrand((prev) => ({
      ...prev,
      ai_summary: `${prev.name} is a bold, ${prev.industry.toLowerCase()} brand with a ${prev.tone.slice(0, 2).join(' and ').toLowerCase()} voice, designed for ${prev.audience}. Content emphasizes ${prev.content_pillars.slice(0, 3).join(', ')}, while avoiding ${prev.forbidden_vocabulary.slice(0, 2).join(' and ')}. The brand embodies ${prev.values.slice(0, 2).join(' and ')} through every piece of content.`,
    }));
    setGenerating(false);
  };

  return (
    <DashboardShell
      title="Brand Brain"
      description="Configure your brand's AI knowledge base"
      actions={
        <button onClick={handleSave} className="btn-primary">
          <Save size={14} />
          {saved ? 'Saved!' : 'Save Brand Brain'}
        </button>
      }
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem' }}>
        {/* Main Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* Basics */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <Brain size={18} color="var(--brand-primary)" />
              <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Brand Basics</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {[
                { label: 'Brand Name', field: 'name' as keyof BrandBrain, placeholder: 'e.g., NovaFit' },
                { label: 'Industry', field: 'industry' as keyof BrandBrain, placeholder: 'e.g., Fitness Technology' },
              ].map(({ label, field, placeholder }) => (
                <div key={field}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
                    {label}
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    value={brand[field] as string || ''}
                    onChange={(e) => updateField(field, e.target.value)}
                    placeholder={placeholder}
                  />
                </div>
              ))}
              <div style={{ gridColumn: '1/-1' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
                  Brand Description
                </label>
                <textarea
                  className="input-field"
                  rows={3}
                  value={brand.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Describe what your brand does..."
                />
              </div>
              <div style={{ gridColumn: '1/-1' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
                  Target Audience
                </label>
                <textarea
                  className="input-field"
                  rows={2}
                  value={brand.audience}
                  onChange={(e) => updateField('audience', e.target.value)}
                  placeholder="Describe your ideal customer..."
                />
              </div>
            </div>
          </div>

          {/* Voice & Personality */}
          <div className="card">
            <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 1.25rem 0', color: 'var(--text-primary)' }}>
              Voice & Personality
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <TagInput label="Tone" tags={brand.tone} onAdd={(t) => addTag('tone', t)} onRemove={(t) => removeTag('tone', t)} color="#6366f1" />
              <TagInput label="Personality Traits" tags={brand.personality} onAdd={(t) => addTag('personality', t)} onRemove={(t) => removeTag('personality', t)} color="#8b5cf6" />
              <TagInput label="Brand Values" tags={brand.values} onAdd={(t) => addTag('values', t)} onRemove={(t) => removeTag('values', t)} color="#22d3ee" />
            </div>
          </div>

          {/* Products & Goals */}
          <div className="card">
            <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 1.25rem 0', color: 'var(--text-primary)' }}>
              Products, Services & Goals
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <TagInput label="Products" tags={brand.products} onAdd={(t) => addTag('products', t)} onRemove={(t) => removeTag('products', t)} color="#10b981" />
              <TagInput label="Services" tags={brand.services} onAdd={(t) => addTag('services', t)} onRemove={(t) => removeTag('services', t)} color="#f59e0b" />
              <TagInput label="Business Goals" tags={brand.goals} onAdd={(t) => addTag('goals', t)} onRemove={(t) => removeTag('goals', t)} color="#3b82f6" />
            </div>
          </div>

          {/* Content Strategy */}
          <div className="card">
            <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 1.25rem 0', color: 'var(--text-primary)' }}>
              Content Strategy
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <TagInput label="Content Pillars" tags={brand.content_pillars} onAdd={(t) => addTag('content_pillars', t)} onRemove={(t) => removeTag('content_pillars', t)} color="#6366f1" />
              <TagInput label="Preferred Vocabulary" tags={brand.preferred_vocabulary} onAdd={(t) => addTag('preferred_vocabulary', t)} onRemove={(t) => removeTag('preferred_vocabulary', t)} color="#22d3ee" />
              <TagInput label="Forbidden Vocabulary 🚫" tags={brand.forbidden_vocabulary} onAdd={(t) => addTag('forbidden_vocabulary', t)} onRemove={(t) => removeTag('forbidden_vocabulary', t)} color="#ef4444" />
            </div>
          </div>
        </div>

        {/* Right: AI Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* AI Summary */}
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.08) 0%, rgba(139,92,246,0.08) 100%)', border: '1px solid rgba(99,102,241,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <Sparkles size={16} color="var(--brand-primary)" />
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>AI Brand Summary</h3>
            </div>
            {brand.ai_summary ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
                {brand.ai_summary}
              </p>
            ) : (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6, fontStyle: 'italic' }}>
                No AI summary generated yet. Fill in your brand details and click &quot;Generate Summary&quot;.
              </p>
            )}
            <button
              className="btn-primary"
              onClick={handleGenerateSummary}
              disabled={generating}
              style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }}
            >
              <Sparkles size={13} />
              {generating ? 'Generating...' : 'Generate AI Summary'}
            </button>
          </div>

          {/* Content Pillars Preview */}
          <div className="card">
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, margin: '0 0 1rem 0', color: 'var(--text-primary)' }}>
              Content Pillars
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              {brand.content_pillars.map((pillar, i) => {
                const colors = ['#6366f1', '#8b5cf6', '#22d3ee', '#10b981', '#f59e0b'];
                const color = colors[i % colors.length];
                return (
                  <div
                    key={pillar}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.625rem',
                      padding: '0.5rem 0.75rem',
                      background: `${color}12`,
                      border: `1px solid ${color}25`,
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: color, flexShrink: 0 }} />
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{pillar}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Brand Health */}
          <div className="card">
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, margin: '0 0 1rem 0', color: 'var(--text-primary)' }}>
              Brand Brain Health
            </h3>
            {[
              { label: 'Brand Definition', value: brand.description ? 100 : 0 },
              { label: 'Audience Clarity', value: brand.audience ? 100 : 0 },
              { label: 'Voice & Tone', value: Math.min(brand.tone.length * 25, 100) },
              { label: 'Content Strategy', value: Math.min(brand.content_pillars.length * 20, 100) },
              { label: 'Vocabulary Guide', value: Math.min((brand.preferred_vocabulary.length + brand.forbidden_vocabulary.length) * 10, 100) },
            ].map(({ label, value }) => (
              <div key={label} style={{ marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.775rem', marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                  <span style={{ color: value === 100 ? 'var(--color-success)' : 'var(--text-muted)', fontWeight: 600 }}>
                    {value}%
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${value}%`,
                      background: value === 100 ? 'var(--color-success)' : 'var(--brand-gradient)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
