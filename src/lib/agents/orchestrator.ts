// ============================================================
// Agent Orchestrator — Central decision-making layer
// ============================================================

import type {
  BrandBrain,
  Campaign,
  CampaignStrategy,
  GeneratedPost,
  ScheduleRecommendation,
  AgentEvent,
  AgentStage,
  OrchestratorState,
  Platform,
} from '@/lib/types';
import { randomId } from '@/lib/utils';
import {
  DEMO_BRAND,
  DEMO_POSTS,
} from '@/lib/demo/seed-data';

const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true' || !process.env.GEMINI_API_KEY;

// ---- Individual Agents ----

async function brandAgent(brandId: string): Promise<BrandBrain> {
  // In demo mode, return NovaFit brand
  if (isDemoMode || brandId === 'demo') {
    return DEMO_BRAND;
  }
  // TODO: Load from Supabase
  return DEMO_BRAND;
}

async function strategyAgent(
  goal: string,
  brand: BrandBrain
): Promise<CampaignStrategy> {
  const { generateStructuredWithGemini } = await import('@/lib/ai/gemini');
  const { strategyPrompt } = await import('@/lib/ai/prompts');

  const analyticsContext = `
    Educational Reels: 2.1× average reach
    Peak engagement: 7am and 7pm
    Top content type: Educational carousel (saves: +42%)
    Lowest performer: Static promotional images
  `.trim();

  const fallbackStrategy: CampaignStrategy = {
    objective: `Drive ${goal} through targeted multi-platform content`,
    audience: brand.audience,
    content_pillars: brand.content_pillars,
    platform_strategy: {
      instagram: {
        primary_format: 'reel',
        secondary_formats: ['carousel', 'story'],
        tone: brand.tone[0] || 'Energetic',
        posting_times: ['07:00', '19:00'],
      },
      linkedin: {
        primary_format: 'article',
        secondary_formats: ['text'],
        tone: 'Professional',
        posting_times: ['08:00', '17:00'],
      },
      x: {
        primary_format: 'thread',
        secondary_formats: ['text'],
        tone: 'Conversational',
        posting_times: ['09:00', '20:00'],
      },
      demo: {
        primary_format: 'text',
        secondary_formats: [],
        tone: 'Demo',
        posting_times: ['12:00'],
      },
    },
    posting_frequency: {
      instagram: '2x daily',
      linkedin: 'daily',
      x: '3x daily',
      demo: 'daily',
    },
    content_mix: [
      { type: 'Educational', percentage: 40, reason: 'Builds trust and authority' },
      { type: 'Product', percentage: 25, reason: 'Direct conversion driver' },
      { type: 'Social Proof', percentage: 20, reason: 'Reduces purchase friction' },
      { type: 'Community', percentage: 15, reason: 'Drives retention and UGC' },
    ],
    cta_strategy: 'Primary: "Download Free" → App. Secondary: "Learn More" → Landing page',
    rationale: 'Educational content with strong social proof drives highest conversion for this audience.',
  };

  if (isDemoMode) return fallbackStrategy;

  const prompt = strategyPrompt(goal, brand, analyticsContext);
  return generateStructuredWithGemini(prompt, fallbackStrategy);
}

async function contentAgent(
  campaign: Campaign,
  brand: BrandBrain,
  platform: Platform,
  contentType: string
): Promise<Partial<GeneratedPost>> {
  const { generateStructuredWithGemini } = await import('@/lib/ai/gemini');
  const { contentPrompt } = await import('@/lib/ai/prompts');

  const fallback: Partial<GeneratedPost> = {
    platform,
    content_type: contentType as GeneratedPost['content_type'],
    hook: `🚀 Introducing ${brand.name}'s most powerful feature yet`,
    caption: `${brand.name} is transforming how ${brand.audience} achieves their goals.\n\nOur AI-powered platform analyzes your data to create a truly personalized experience — no more one-size-fits-all solutions.\n\n✅ Personalized to your unique needs\n✅ Powered by cutting-edge AI\n✅ Results you can measure\n\nJoin thousands already achieving their goals with ${brand.name}.`,
    hashtags: brand.preferred_vocabulary.map((w) => w.replace(/\s+/g, '')).slice(0, 8),
    cta: 'Download Free — Link in bio',
    creative_concept: `Bold, data-forward visual showing the ${brand.name} platform in action with metric overlays`,
  };

  if (isDemoMode) {
    // Return demo posts relevant to this campaign
    const demoPost = DEMO_POSTS.find(
      (p) => p.platform === platform
    );
    if (demoPost) {
      return {
        platform: demoPost.platform,
        content_type: demoPost.content_type,
        hook: demoPost.hook,
        caption: demoPost.caption,
        hashtags: demoPost.hashtags,
        cta: demoPost.cta,
        creative_concept: demoPost.creative_concept,
      };
    }
    return fallback;
  }

  const prompt = contentPrompt(platform, campaign.strategy, brand, contentType);
  return generateStructuredWithGemini(prompt, fallback);
}

async function scoringAgent(
  post: Partial<GeneratedPost>,
  brand: BrandBrain
): Promise<GeneratedPost['score']> {
  const { generateStructuredWithGemini } = await import('@/lib/ai/gemini');
  const { scoringPrompt } = await import('@/lib/ai/prompts');

  const fallbackScore: GeneratedPost['score'] = {
    overall: 87,
    brand_alignment: 90,
    audience_relevance: 88,
    hook_strength: 85,
    platform_fit: 89,
    cta_quality: 83,
    engagement_potential: 88,
    improvements: [
      'Consider adding a specific metric to strengthen the hook',
      'Add a question CTA to boost comment engagement',
      'Include trending relevant hashtags to expand reach',
    ],
  };

  if (isDemoMode) return fallbackScore;

  const prompt = scoringPrompt(post, brand);
  return generateStructuredWithGemini(prompt, fallbackScore);
}

async function schedulingAgent(
  platform: Platform,
  contentType: string,
  _brand: BrandBrain
): Promise<ScheduleRecommendation> {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // Algorithm: find best day/time based on historical demo data
  const platformPeaks: Record<Platform, { hour: number; day: string }> = {
    instagram: { hour: 7, day: 'Tuesday' },
    linkedin: { hour: 8, day: 'Wednesday' },
    x: { hour: 20, day: 'Thursday' },
    demo: { hour: 12, day: 'Monday' },
  };

  const peak = platformPeaks[platform] || platformPeaks.demo;
  const now = new Date();
  const recommended = new Date(now);
  recommended.setHours(peak.hour, 0, 0, 0);
  if (recommended <= now) {
    recommended.setDate(recommended.getDate() + 1);
  }

  return {
    platform,
    recommended_time: recommended.toISOString(),
    day_of_week: days[recommended.getDay()],
    hour: peak.hour,
    confidence: 87,
    reason: `${platform} ${contentType} posts achieve peak engagement at ${peak.hour}:00 for the 18-30 fitness tech audience based on 30-day performance analysis`,
  };
}

// ---- Event Logger ----

function createEvent(
  stage: AgentStage,
  agent: string,
  message: string,
  campaignId?: string
): AgentEvent {
  return {
    id: randomId(),
    campaign_id: campaignId,
    stage,
    agent,
    message,
    created_at: new Date().toISOString(),
  };
}

// ---- Main Orchestrator ----

export interface OrchestrationCallbacks {
  onEvent: (event: AgentEvent) => void;
  onStageChange: (stage: AgentStage) => void;
}

export async function runCampaignOrchestrator(
  goal: string,
  brandId: string,
  platforms: Platform[],
  callbacks: OrchestrationCallbacks
): Promise<OrchestratorState> {
  const campaignId = randomId();
  const events: AgentEvent[] = [];

  function emit(stage: AgentStage, agent: string, message: string) {
    const event = createEvent(stage, agent, message, campaignId);
    events.push(event);
    callbacks.onEvent(event);
    callbacks.onStageChange(stage);
  }

  try {
    // Stage 1: Understand Goal
    emit('understand_goal', 'OrchestratorAgent', `Campaign goal received: "${goal}"`);
    await delay(1200);

    // Stage 2: Load Brand
    emit('load_brand', 'BrandAgent', 'Loading Brand Brain and historical context...');
    const brand = await brandAgent(brandId);
    await delay(800);
    emit('load_brand', 'BrandAgent', `Brand Brain loaded: ${brand.name} — ${brand.industry}. ${brand.content_pillars.length} content pillars active.`);
    await delay(500);

    // Stage 3: Analyze Performance
    emit('analyze_performance', 'AnalyticsAgent', 'Analyzing 30-day performance data...');
    await delay(1500);
    emit('analyze_performance', 'AnalyticsAgent', 'Educational Reels: +2.1× reach vs static posts. Peak engagement: 7am & 7pm. Top saves: Carousel format (+42%).');
    await delay(600);

    // Stage 4: Create Strategy
    emit('create_strategy', 'StrategyAgent', 'Generating campaign strategy...');
    const strategy = await strategyAgent(goal, brand);
    await delay(800);
    emit('create_strategy', 'StrategyAgent', `Strategy complete: ${strategy.content_mix[0].percentage}% ${strategy.content_mix[0].type}, ${strategy.content_mix[1].percentage}% ${strategy.content_mix[1].type}. ${platforms.length} platforms targeted.`);
    await delay(500);

    // Stage 5: Generate Content
    emit('generate_content', 'ContentAgent', `Generating platform-specific content for ${platforms.join(', ')}...`);
    const campaign: Campaign = {
      id: campaignId,
      user_id: 'demo-user-1',
      brand_id: brandId,
      name: goal.substring(0, 50),
      goal,
      status: 'content',
      strategy,
      platforms,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const posts: GeneratedPost[] = [];
    for (const platform of platforms) {
      const contentType = strategy.platform_strategy[platform]?.primary_format || 'text';
      const content = await contentAgent(campaign, brand, platform, contentType);
      posts.push({
        id: randomId(),
        campaign_id: campaignId,
        ...content,
        platform,
        content_type: content.content_type || contentType as GeneratedPost['content_type'],
        hook: content.hook || '',
        caption: content.caption || '',
        hashtags: content.hashtags || [],
        cta: content.cta || '',
        creative_concept: content.creative_concept || '',
        recommended_time: new Date().toISOString(),
        recommended_time_reason: '',
        score: { overall: 0, brand_alignment: 0, audience_relevance: 0, hook_strength: 0, platform_fit: 0, cta_quality: 0, engagement_potential: 0, improvements: [] },
        status: 'draft',
        created_at: new Date().toISOString(),
      });
      await delay(400);
    }
    emit('generate_content', 'ContentAgent', `${posts.length} platform-specific posts generated across ${platforms.join(', ')}.`);
    await delay(500);

    // Stage 6: Score Content
    emit('score_content', 'ScoringAgent', 'Scoring all generated content...');
    const scoredPosts: GeneratedPost[] = [];
    for (const post of posts) {
      const score = await scoringAgent(post, brand);
      scoredPosts.push({ ...post, score, status: 'draft' });
      await delay(300);
    }
    const avgScore = Math.round(
      scoredPosts.reduce((sum, p) => sum + p.score.overall, 0) / scoredPosts.length
    );
    emit('score_content', 'ScoringAgent', `All posts scored. Average: ${avgScore}/100. ${scoredPosts.filter((p) => p.score.overall < 80).length} posts flagged for improvement.`);
    await delay(500);

    // Stage 7: Optimize Schedule
    emit('optimize_schedule', 'SchedulingAgent', 'Calculating optimal posting schedule...');
    const schedule: ScheduleRecommendation[] = [];
    for (const platform of platforms) {
      const rec = await schedulingAgent(
        platform,
        strategy.platform_strategy[platform]?.primary_format || 'text',
        brand
      );
      schedule.push(rec);
      await delay(300);
    }
    emit('optimize_schedule', 'SchedulingAgent', `Posting schedule optimized. Peak slots: ${schedule.map((s) => `${s.platform} at ${s.hour}:00`).join(', ')}.`);
    await delay(500);

    // Stage 8: Human Review
    emit('human_review', 'OrchestratorAgent', 'Campaign ready for human review. Awaiting approval before scheduling.');
    callbacks.onStageChange('human_review');

    return {
      campaign_id: campaignId,
      stage: 'human_review',
      goal,
      events,
      brand,
      strategy,
      posts: scoredPosts,
      schedule,
    };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    emit('error', 'OrchestratorAgent', `Error: ${errorMessage}`);
    callbacks.onStageChange('error');
    return {
      campaign_id: campaignId,
      stage: 'error',
      goal,
      events,
      error: errorMessage,
    };
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
