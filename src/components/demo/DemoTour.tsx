'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useDemoTour, DEMO_STEPS } from '@/context/DemoTourContext';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  CheckCircle2,
  Zap,
} from 'lucide-react';

export function DemoTourOverlay() {
  const { isActive, currentStep, steps, stop, next, prev, goTo, currentStepData } = useDemoTour();
  const router = useRouter();
  const hasNavigated = useRef<string>('');

  // Navigate when step changes
  useEffect(() => {
    if (!currentStepData) return;
    const target = currentStepData.page;
    if (hasNavigated.current !== `${currentStep}-${target}`) {
      hasNavigated.current = `${currentStep}-${target}`;
      router.push(target);
    }
  }, [currentStep, currentStepData, router]);

  if (!isActive || !currentStepData) return null;

  const isFirst = currentStep === 0;
  const isLast = currentStep === steps.length - 1;
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <>
      {/* Semi-transparent page overlay (non-blocking) */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.45)',
          zIndex: 9000,
          pointerEvents: 'none',
        }}
      />

      {/* Step Card — bottom center */}
      <div
        style={{
          position: 'fixed',
          bottom: '2rem',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(640px, calc(100vw - 2rem))',
          zIndex: 9010,
          animation: 'slideUpFade 0.3s ease both',
        }}
      >
        {/* Card */}
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(13,14,22,0.98) 0%, rgba(18,19,32,0.98) 100%)',
            border: '1px solid rgba(99,102,241,0.35)',
            borderRadius: '20px',
            boxShadow: '0 24px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(99,102,241,0.1), inset 0 1px 0 rgba(255,255,255,0.06)',
            overflow: 'hidden',
          }}
        >
          {/* Progress Bar */}
          <div style={{ height: 3, background: 'rgba(255,255,255,0.06)' }}>
            <div
              style={{
                height: '100%',
                background: 'linear-gradient(90deg, #6366f1, #8b5cf6, #22d3ee)',
                width: `${progress}%`,
                transition: 'width 0.4s ease',
                borderRadius: '999px',
              }}
            />
          </div>

          <div style={{ padding: '1.5rem 1.75rem' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '14px',
                    background: 'rgba(99,102,241,0.15)',
                    border: '1px solid rgba(99,102,241,0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.3rem',
                    flexShrink: 0,
                  }}
                >
                  {currentStepData.icon}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: 3 }}>
                    <span
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 800,
                        padding: '0.15rem 0.5rem',
                        borderRadius: '999px',
                        background: 'rgba(99,102,241,0.2)',
                        color: 'var(--text-brand)',
                        letterSpacing: '0.05em',
                      }}
                    >
                      {currentStepData.tag}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      Step {currentStep + 1} of {steps.length}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, lineHeight: 1.3 }}>
                    {currentStepData.title}
                  </h3>
                </div>
              </div>
              <button
                onClick={stop}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '10px',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-muted)',
                  flexShrink: 0,
                  transition: 'all 0.2s',
                }}
                title="Exit demo"
              >
                <X size={14} />
              </button>
            </div>

            {/* Description */}
            <p
              style={{
                fontSize: '0.875rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.7,
                margin: '0 0 1.25rem 0',
              }}
            >
              {currentStepData.description}
            </p>

            {/* Step Dots */}
            <div style={{ display: 'flex', gap: '0.375rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
              {steps.map((step, i) => (
                <button
                  key={step.id}
                  onClick={() => goTo(i)}
                  style={{
                    width: i === currentStep ? 24 : 8,
                    height: 8,
                    borderRadius: '999px',
                    background:
                      i < currentStep
                        ? 'var(--color-success)'
                        : i === currentStep
                        ? 'var(--brand-primary)'
                        : 'rgba(255,255,255,0.12)',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    padding: 0,
                    flexShrink: 0,
                  }}
                  title={step.title}
                />
              ))}
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <button
                onClick={prev}
                disabled={isFirst}
                className="btn-ghost"
                style={{
                  opacity: isFirst ? 0.3 : 1,
                  padding: '0.5rem 1rem',
                  fontSize: '0.8rem',
                }}
              >
                <ChevronLeft size={15} />
                Back
              </button>

              <div style={{ flex: 1 }} />

              {isLast ? (
                <button
                  onClick={stop}
                  className="btn-primary"
                  style={{ padding: '0.5rem 1.5rem', fontSize: '0.875rem' }}
                >
                  <CheckCircle2 size={15} />
                  Finish Tour
                </button>
              ) : (
                <button
                  onClick={next}
                  className="btn-primary"
                  style={{ padding: '0.5rem 1.5rem', fontSize: '0.875rem' }}
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Step Sidebar — left side */}
      <div
        style={{
          position: 'fixed',
          left: '1.5rem',
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 9010,
          display: 'flex',
          flexDirection: 'column',
          gap: '0.375rem',
          maxHeight: '80vh',
          overflowY: 'auto',
        }}
      >
        {steps.map((step, i) => {
          const isDone = i < currentStep;
          const isCurrent = i === currentStep;
          return (
            <button
              key={step.id}
              onClick={() => goTo(i)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.375rem 0.625rem',
                borderRadius: '10px',
                border: `1px solid ${isCurrent ? 'rgba(99,102,241,0.4)' : 'transparent'}`,
                background: isCurrent
                  ? 'rgba(99,102,241,0.15)'
                  : isDone
                  ? 'rgba(16,185,129,0.08)'
                  : 'rgba(0,0,0,0.4)',
                cursor: 'pointer',
                transition: 'all 0.2s',
                backdropFilter: 'blur(8px)',
                textAlign: 'left',
                width: isCurrent ? 'auto' : 32,
                overflow: 'hidden',
                whiteSpace: 'nowrap',
              }}
              title={step.title}
            >
              <span style={{ fontSize: '0.85rem', flexShrink: 0 }}>
                {isDone ? '✓' : step.icon}
              </span>
              {isCurrent && (
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-brand)' }}>
                  {step.tag}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <style jsx>{`
        @keyframes slideUpFade {
          from { opacity: 0; transform: translateX(-50%) translateY(16px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>
    </>
  );
}

// The trigger button — shown in topbar
export function DemoTourButton() {
  const { isActive, start, stop } = useDemoTour();

  return (
    <button
      id="demo-tour-button"
      onClick={isActive ? stop : start}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.375rem',
        padding: '0.4rem 0.875rem',
        borderRadius: '10px',
        border: `1px solid ${isActive ? 'rgba(239,68,68,0.4)' : 'rgba(99,102,241,0.5)'}`,
        background: isActive
          ? 'rgba(239,68,68,0.1)'
          : 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.15))',
        color: isActive ? '#ef4444' : 'var(--text-brand)',
        fontSize: '0.775rem',
        fontWeight: 700,
        cursor: 'pointer',
        transition: 'all 0.2s',
        letterSpacing: '0.02em',
        boxShadow: isActive ? 'none' : '0 0 0 1px rgba(99,102,241,0.1)',
        animation: !isActive ? 'subtlePulse 2.5s infinite' : 'none',
      }}
    >
      {isActive ? (
        <>
          <X size={13} />
          Exit Demo
        </>
      ) : (
        <>
          <Play size={12} style={{ fill: 'currentColor' }} />
          Watch Demo
        </>
      )}
      <style jsx>{`
        @keyframes subtlePulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(99,102,241,0.3); }
          50% { box-shadow: 0 0 0 4px rgba(99,102,241,0.08); }
        }
      `}</style>
    </button>
  );
}
