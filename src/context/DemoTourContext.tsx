'use client';

import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export interface DemoStep {
  id: number;
  title: string;
  description: string;
  page: string;
  highlight?: string; // CSS selector to spotlight
  autoAction?: string; // special action key
  duration: number; // ms before auto-advance (0 = manual only)
  icon: string;
  tag: string;
}

export const DEMO_STEPS: DemoStep[] = [
  {
    id: 1,
    title: 'Welcome to BrandPilot AI',
    description: 'This is your autonomous social media command center. BrandPilot AI manages your entire social presence — from strategy to posting to engagement — all powered by AI.',
    page: '/dashboard',
    icon: '🚀',
    tag: 'Overview',
    duration: 0,
  },
  {
    id: 2,
    title: 'Real-Time Performance Dashboard',
    description: 'At a glance: NovaFit gained +14% followers, +32% engagement, and +21% reach this month. Every metric is tracked in real time across all platforms.',
    page: '/dashboard',
    highlight: '.metrics-grid',
    icon: '📊',
    tag: 'Dashboard',
    duration: 0,
  },
  {
    id: 3,
    title: 'Brand Brain — The AI\'s Memory',
    description: 'The Brand Brain stores everything the AI needs to know about your brand — voice, personality, products, content pillars, and forbidden vocabulary. Every piece of generated content references this.',
    page: '/brand-brain',
    icon: '🧠',
    tag: 'Brand Brain',
    duration: 0,
  },
  {
    id: 4,
    title: 'Launch an AI Campaign',
    description: 'Now watch the magic. We\'ve pre-filled a campaign goal: "Launch our new AI fitness coach and drive 5,000 app downloads." Click the button to start all 8 AI agents simultaneously.',
    page: '/agent',
    autoAction: 'prefill',
    icon: '⚡',
    tag: 'Agent Center',
    duration: 0,
  },
  {
    id: 5,
    title: 'AI Agents Are Working',
    description: 'Watch 8 specialized agents run in sequence: Brand → Strategy → Content → Scoring → Scheduling → Review. Each agent streams its thoughts in real time to the live feed on the right.',
    page: '/agent',
    autoAction: 'run',
    icon: '🤖',
    tag: 'Agent Pipeline',
    duration: 0,
  },
  {
    id: 6,
    title: 'Campaign Results — Scored Posts',
    description: 'The AI generated platform-specific posts, each scored 0-100 across 6 dimensions: Brand Alignment, Hook Strength, CTA Quality, Platform Fit, Engagement Potential, and Audience Relevance.',
    page: '/agent',
    autoAction: 'results',
    icon: '⭐',
    tag: 'Content Scoring',
    duration: 0,
  },
  {
    id: 7,
    title: 'Content Calendar — Auto-Scheduled',
    description: 'The Scheduling Agent analyzed your audience\'s peak engagement times and placed every post at the optimal moment. Tuesday 7am for Instagram. Wednesday 8am for LinkedIn.',
    page: '/calendar',
    icon: '📅',
    tag: 'Calendar',
    duration: 0,
  },
  {
    id: 8,
    title: 'Engagement — Human-in-the-Loop',
    description: 'The AI classified 7 real comments by sentiment, intent, and priority — then drafted replies. Negative comments require your approval before sending. Full control, zero manual work.',
    page: '/engagement',
    icon: '💬',
    tag: 'Engagement',
    duration: 0,
  },
  {
    id: 9,
    title: 'Analytics — What\'s Actually Working',
    description: 'Educational Reels are generating 8.2% engagement vs 2.8% for static images. The AI surfaces these insights automatically so you always know what to double down on.',
    page: '/analytics',
    icon: '📈',
    tag: 'Analytics',
    duration: 0,
  },
  {
    id: 10,
    title: 'Learning Loop — Continuous Optimization',
    description: 'After every campaign, the Learning Agent compares results against benchmarks and adjusts your strategy. Increase Reels by 40%. Drop static images by 30%. BrandPilot gets smarter with every post.',
    page: '/learning',
    icon: '🎯',
    tag: 'Learning',
    duration: 0,
  },
];

interface DemoTourContextValue {
  isActive: boolean;
  currentStep: number;
  steps: DemoStep[];
  start: () => void;
  stop: () => void;
  next: () => void;
  prev: () => void;
  goTo: (step: number) => void;
  currentStepData: DemoStep | null;
}

const DemoTourContext = createContext<DemoTourContextValue | null>(null);

export function DemoTourProvider({ children }: { children: ReactNode }) {
  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const start = useCallback(() => {
    setCurrentStep(0);
    setIsActive(true);
  }, []);

  const stop = useCallback(() => {
    setIsActive(false);
    setCurrentStep(0);
  }, []);

  const next = useCallback(() => {
    setCurrentStep((s) => {
      if (s >= DEMO_STEPS.length - 1) return s;
      return s + 1;
    });
  }, []);

  const prev = useCallback(() => {
    setCurrentStep((s) => Math.max(0, s - 1));
  }, []);

  const goTo = useCallback((step: number) => {
    setCurrentStep(step);
  }, []);

  const currentStepData = isActive ? DEMO_STEPS[currentStep] : null;

  return (
    <DemoTourContext.Provider value={{ isActive, currentStep, steps: DEMO_STEPS, start, stop, next, prev, goTo, currentStepData }}>
      {children}
    </DemoTourContext.Provider>
  );
}

export function useDemoTour() {
  const ctx = useContext(DemoTourContext);
  if (!ctx) throw new Error('useDemoTour must be used within DemoTourProvider');
  return ctx;
}
