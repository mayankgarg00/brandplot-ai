# BrandPilot AI

> **Autonomous AI Social Media Operations Platform**

BrandPilot AI is a hackathon-ready, production-quality SaaS that autonomously manages a brand's social media presence — from strategy to content creation, scheduling, engagement monitoring, and continuous learning.

---

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — runs in **Demo Mode** with the NovaFit brand. No API keys required.

---

## Demo Flow (3-5 minutes)

1. **Dashboard** — See 30-day metrics: Engagement +32%, Reach +21%, Followers +14%
2. **Brand Brain** — Review NovaFit's AI-powered brand configuration
3. **Agent Center** — Enter: *"Launch our new AI fitness coach"* → Click **Launch AI Campaign**
4. Watch the live agent pipeline animate in real time
5. Review generated posts with scoring breakdowns
6. **Calendar** — See the auto-recommended posting schedule
7. **Engagement** — Comment analysis + human approval for negative comments
8. **Analytics** — Performance charts and AI insights
9. **Learning** — Strategy optimization based on what worked

---

## Architecture

```
GOAL → ORCHESTRATOR
         ↓
    BrandAgent → StrategyAgent → ContentAgent
         ↓            ↓               ↓
    ScoringAgent → SchedulingAgent → EngagementAgent
         ↓
    AnalyticsAgent → LearningAgent → Optimized Strategy
         ↓
    Human Review → Approve → Publish
```

## Tech Stack

- **Framework**: Next.js 15, App Router, TypeScript
- **AI**: Google Gemini 1.5 Flash/Pro (falls back to demo data without key)
- **Database**: Supabase (PostgreSQL)
- **Styling**: Tailwind CSS + custom dark SaaS design system
- **Charts**: Recharts
- **Icons**: Lucide React

## Environment Variables

Copy `.env.example` to `.env.local`. All variables are optional for demo mode.

| Variable | Description |
|----------|-------------|
| `GEMINI_API_KEY` | Google AI key — enables live generation |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |

## Security

- All AI/service keys are server-side only
- Human-in-the-loop for sensitive operations
- AI content sanitized before rendering
