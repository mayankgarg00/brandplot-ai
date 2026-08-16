// ============================================================
// NovaFit — Demo Brand Seed Data
// Realistic 30-day analytics, posts, comments, campaigns
// ============================================================

import type {
  BrandBrain,
  Campaign,
  GeneratedPost,
  Comment,
  AnalyticsMetrics,
  DailyMetric,
  LearningReport,
  AgentEvent,
} from '@/lib/types';

// ---- Brand ----

export const DEMO_BRAND: BrandBrain = {
  id: 'demo-brand-1',
  user_id: 'demo-user-1',
  name: 'NovaFit',
  industry: 'Fitness Technology',
  description:
    'NovaFit is an AI-powered fitness platform that personalizes workout and nutrition plans for busy professionals aged 18–30, combining wearable data with machine learning.',
  audience:
    'Ambitious professionals aged 18–30 who want to optimize their fitness with minimal time investment. Tech-savvy, health-conscious, results-driven.',
  tone: ['Motivational', 'Knowledgeable', 'Relatable', 'Energetic'],
  personality: ['Bold', 'Innovative', 'Empowering', 'Science-backed'],
  values: ['Performance', 'Efficiency', 'Data-driven results', 'Inclusivity'],
  products: ['NovaFit Pro App', 'AI Fitness Coach', 'Smart Workout Tracker'],
  services: ['Personalized Workout Plans', 'AI Nutrition Coaching', 'Progress Analytics'],
  goals: [
    'Grow to 100K app downloads',
    'Increase engagement on Instagram by 40%',
    'Launch AI Fitness Coach feature',
  ],
  content_pillars: [
    'Educational Fitness Tips',
    'Behind-the-Science',
    'User Transformations',
    'Product Features',
    'Community & Motivation',
  ],
  preferred_vocabulary: ['Optimize', 'Personalized', 'AI-powered', 'Data-driven', 'Results'],
  forbidden_vocabulary: ['Diet', 'Skinny', 'Fat', 'Cheat meal', 'Detox'],
  ai_summary:
    'NovaFit is a bold, science-backed fitness tech brand targeting ambitious 18-30 year olds. Content should be motivational yet educational, leveraging data storytelling and transformation narratives to drive engagement and app downloads.',
  created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  updated_at: new Date().toISOString(),
};

// ---- Analytics ----

export const DEMO_METRICS: AnalyticsMetrics = {
  reach: 284_200,
  impressions: 512_800,
  likes: 18_420,
  comments: 2_341,
  shares: 4_128,
  saves: 6_890,
  clicks: 9_240,
  engagement_rate: 6.48,
  followers: 42_840,
  follower_growth: 14.2,
  conversion_rate: 3.25,
  period: 'month',
  platform: 'all',
  is_demo: true,
};

export const DEMO_METRICS_PREV: AnalyticsMetrics = {
  reach: 234_900,
  impressions: 428_400,
  likes: 13_940,
  comments: 1_876,
  shares: 3_120,
  saves: 5_200,
  clicks: 7_010,
  engagement_rate: 4.91,
  followers: 37_540,
  follower_growth: 8.1,
  conversion_rate: 2.46,
  period: 'month',
  platform: 'all',
  is_demo: true,
};

function generateDailyMetrics(): DailyMetric[] {
  const metrics: DailyMetric[] = [];
  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() - 29);

  for (let i = 0; i < 30; i++) {
    const date = new Date(baseDate);
    date.setDate(baseDate.getDate() + i);
    const weekday = date.getDay();
    const isWeekend = weekday === 0 || weekday === 6;
    const trend = 1 + (i / 30) * 0.35;
    const noise = 0.7 + Math.random() * 0.6;
    const boost = isWeekend ? 1.3 : 1;

    metrics.push({
      date: date.toISOString().split('T')[0],
      reach: Math.round(7200 * trend * noise * boost),
      impressions: Math.round(13500 * trend * noise * boost),
      likes: Math.round(480 * trend * noise * boost),
      comments: Math.round(62 * trend * noise * boost),
      shares: Math.round(108 * trend * noise),
      saves: Math.round(182 * trend * noise),
      engagement_rate: parseFloat((4.2 + (i / 30) * 2.1 + (Math.random() - 0.5) * 0.8).toFixed(2)),
    });
  }
  return metrics;
}

export const DEMO_DAILY_METRICS: DailyMetric[] = generateDailyMetrics();

// ---- Campaigns ----

export const DEMO_CAMPAIGNS: Campaign[] = [
  {
    id: 'demo-camp-1',
    user_id: 'demo-user-1',
    brand_id: 'demo-brand-1',
    name: 'AI Fitness Coach Launch',
    goal: 'Launch our new AI fitness coach feature and drive 5,000 app downloads in 2 weeks',
    status: 'active',
    platforms: ['instagram', 'linkedin', 'x'],
    start_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    end_date: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    strategy: {
      objective: 'Drive feature adoption and app downloads for AI Fitness Coach launch',
      audience:
        'Fitness enthusiasts aged 18-30, tech-savvy professionals looking to optimize workout routines',
      content_pillars: ['Product Education', 'User Stories', 'Scientific Backing', 'FOMO & Exclusivity'],
      platform_strategy: {
        instagram: {
          primary_format: 'reel',
          secondary_formats: ['carousel', 'story'],
          tone: 'Energetic and visual',
          posting_times: ['07:00', '12:00', '19:00'],
        },
        linkedin: {
          primary_format: 'article',
          secondary_formats: ['text'],
          tone: 'Professional and data-driven',
          posting_times: ['08:00', '17:00'],
        },
        x: {
          primary_format: 'thread',
          secondary_formats: ['text'],
          tone: 'Punchy and conversational',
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
        { type: 'Educational / How-to', percentage: 40, reason: 'Builds trust and demonstrates value' },
        { type: 'Product Feature', percentage: 25, reason: 'Direct conversion driver' },
        { type: 'User Transformation', percentage: 20, reason: 'Social proof and aspiration' },
        { type: 'Community / Motivation', percentage: 15, reason: 'Retention and engagement' },
      ],
      cta_strategy:
        'Primary CTA: "Download Free" → App Store link. Secondary: "See how it works" → product demo video',
      rationale:
        'Educational content + social proof drives the highest saves and shares for fitness tech audiences',
    },
  },
  {
    id: 'demo-camp-2',
    user_id: 'demo-user-1',
    brand_id: 'demo-brand-1',
    name: 'Summer Body Science',
    goal: 'Increase brand awareness with educational content series',
    status: 'completed',
    platforms: ['instagram', 'x'],
    start_date: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString(),
    end_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-camp-3',
    user_id: 'demo-user-1',
    brand_id: 'demo-brand-1',
    name: 'Q3 Brand Awareness Push',
    goal: 'Drive 2K new followers across platforms',
    status: 'scheduled',
    platforms: ['instagram', 'linkedin'],
    start_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    end_date: new Date(Date.now() + 17 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
];

// ---- Posts ----

export const DEMO_POSTS: GeneratedPost[] = [
  {
    id: 'demo-post-1',
    campaign_id: 'demo-camp-1',
    platform: 'instagram',
    content_type: 'reel',
    hook: '🧬 Your AI coach just got smarter.',
    caption:
      "Most people work out harder. NovaFit users work out smarter.\n\nOur new AI Fitness Coach analyzes your sleep, recovery, and energy levels to build a personalized workout — every single day.\n\nNo more one-size-fits-all plans. Just data-driven results, personalized to YOU.\n\n🎯 Results from our beta testers:\n✅ 3.2x faster recovery\n✅ 28% strength improvement in 8 weeks\n✅ 94% adherence rate (vs 23% industry avg)\n\nThe AI Fitness Coach is live. Download NovaFit free 👇",
    hashtags: [
      '#FitnessTech',
      '#AIFitness',
      '#WorkoutSmarter',
      '#NovaFit',
      '#PersonalizedFitness',
      '#HealthTech',
      '#FitnessMotivation',
      '#DataDrivenFitness',
    ],
    cta: 'Download NovaFit Free — Link in bio',
    creative_concept:
      'Split-screen reel: left side shows generic gym routine, right side shows NovaFit AI adapting workout in real-time with data overlay',
    recommended_time: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    recommended_time_reason: 'Peak Instagram engagement for 18-30 fitness audience on weekday mornings',
    score: {
      overall: 92,
      brand_alignment: 95,
      audience_relevance: 91,
      hook_strength: 90,
      platform_fit: 94,
      cta_quality: 88,
      engagement_potential: 93,
      improvements: ['Add trending audio to increase Reel reach by ~15%', 'Consider adding subtitles for silent viewers'],
    },
    status: 'approved',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-post-2',
    campaign_id: 'demo-camp-1',
    platform: 'linkedin',
    content_type: 'article',
    hook: 'The fitness industry has a personalization problem. We solved it.',
    caption:
      "The global fitness market is worth $96 billion, yet 73% of people abandon their workout plans within 3 months.\n\nThe reason? Cookie-cutter programs that ignore individual biology.\n\nAt NovaFit, we spent 18 months building an AI model trained on 2.4M workout sessions, 8M recovery data points, and peer-reviewed sports science research.\n\nThe result: An AI coach that adapts every workout to your HRV, sleep quality, and energy — in real time.\n\nBeta results across 1,200 users:\n→ 2.8× improvement in program adherence\n→ 31% fewer overtraining injuries\n→ 94% user satisfaction rate\n\nThis is what personalized fitness looks like at scale.\n\nThe AI Fitness Coach is now live. I'd love your thoughts — what's been your biggest challenge with fitness consistency?",
    hashtags: ['#FitnessTechnology', '#AIInnovation', '#HealthTech', '#PersonalizedHealth', '#StartupLife'],
    cta: 'Try the AI Fitness Coach free for 30 days',
    creative_concept:
      'Clean infographic showing data pipeline from wearable sensors → AI model → personalized workout output',
    recommended_time: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
    recommended_time_reason: 'LinkedIn professional audience most active 8–10am weekdays',
    score: {
      overall: 88,
      brand_alignment: 92,
      audience_relevance: 94,
      hook_strength: 85,
      platform_fit: 90,
      cta_quality: 86,
      engagement_potential: 87,
      improvements: ['Open with a stronger statistic to maximize stop-scroll rate', 'Add a personal anecdote'],
    },
    status: 'approved',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-post-3',
    campaign_id: 'demo-camp-1',
    platform: 'x',
    content_type: 'thread',
    hook: 'We analyzed 2.4M workouts to understand why people quit fitness. Here\'s what we found 🧵',
    caption:
      "1/ Most people don't quit fitness because they're lazy. They quit because their program wasn't built for them.\n\n2/ Our AI analyzed 2.4M workout sessions and found that personalized programs have 4.1× higher completion rates than generic ones.\n\n3/ The problem: Real personalization requires daily data analysis that no human coach can do efficiently at scale.\n\n4/ So we built one. NovaFit AI Coach analyzes your HRV, sleep, and energy before generating your daily workout.\n\n5/ Beta results: 94% adherence rate. Industry average: 23%.\n\n6/ The AI Fitness Coach is live. Try it free → [link]\n\nRT if you've ever quit a fitness plan 💪",
    hashtags: ['#FitnessTech', '#AI', '#Health'],
    cta: 'Try free → novafit.app',
    creative_concept: 'Data visualization thread showing the workout completion rate comparison',
    recommended_time: new Date(Date.now() + 14 * 60 * 60 * 1000).toISOString(),
    recommended_time_reason: 'X tech/health audience peaks at 8pm for thread engagement',
    score: {
      overall: 85,
      brand_alignment: 88,
      audience_relevance: 84,
      hook_strength: 92,
      platform_fit: 87,
      cta_quality: 80,
      engagement_potential: 89,
      improvements: ['Add a poll at the end to boost algorithmic reach', 'Include a data visualization image'],
    },
    status: 'draft',
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-post-4',
    campaign_id: 'demo-camp-1',
    platform: 'instagram',
    content_type: 'carousel',
    hook: '5 reasons your fitness plan isn\'t working (and what to do instead) 📊',
    caption:
      "Save this if you've ever started a fitness routine and stopped within 3 months.\n\nSwipe to see the 5 data-backed reasons most plans fail — and how AI-powered personalization fixes each one.\n\nAt NovaFit, we built our AI coach specifically to solve these problems. The results speak for themselves.\n\n🎯 Download NovaFit free → Link in bio",
    hashtags: [
      '#FitnessTips',
      '#WorkoutAdvice',
      '#AIFitness',
      '#NovaFit',
      '#FitnessScience',
      '#HealthCoach',
      '#PersonalTrainer',
      '#FitnessJourney',
    ],
    cta: 'Save this post + Download NovaFit Free',
    creative_concept:
      '5-slide carousel with bold statistics, minimal design, NovaFit brand colors (deep navy + electric blue)',
    recommended_time: new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString(),
    recommended_time_reason: 'Carousels get 3x higher saves on Tuesday mornings for health content',
    score: {
      overall: 90,
      brand_alignment: 91,
      audience_relevance: 93,
      hook_strength: 88,
      platform_fit: 92,
      cta_quality: 87,
      engagement_potential: 91,
      improvements: ['Start slide 1 with a relatable pain point stat, not a question'],
    },
    status: 'scheduled',
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

// ---- Comments ----

export const DEMO_COMMENTS: Comment[] = [
  {
    id: 'demo-comment-1',
    post_id: 'demo-post-1',
    platform: 'instagram',
    author: 'alex_lifts',
    author_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex',
    content: 'This looks incredible! Been looking for something exactly like this. Does it integrate with Apple Watch?',
    sentiment: 'positive',
    intent: 'question',
    priority: 'high',
    suggested_reply:
      "Hey Alex! 🙌 Yes — NovaFit fully integrates with Apple Watch, Garmin, Fitbit, and Whoop. Our AI uses your HRV and sleep data directly from your wearable to personalize each workout. Download the app and connect your watch in under 2 minutes! Let us know how it goes 💪",
    reply_status: 'approved',
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-comment-2',
    post_id: 'demo-post-1',
    platform: 'instagram',
    author: 'marathonmia',
    author_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mia',
    content: 'Just downloaded! The AI coach immediately adjusted my plan after I logged a poor sleep night. MIND BLOWN. This is the future of fitness 🚀',
    sentiment: 'positive',
    intent: 'praise',
    priority: 'medium',
    suggested_reply:
      "That's exactly what NovaFit is built for, Mia! 🧠 Your body's recovery needs change daily, and your workout plan should too. So glad you're experiencing the difference — your coach will keep learning and improving the more you use it. Tag us in your progress posts! 🏆",
    reply_status: 'approved',
    created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-comment-3',
    post_id: 'demo-post-1',
    platform: 'instagram',
    author: 'frustrated_fitness',
    author_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=frustrated',
    content: "Tried NovaFit for a week. The app crashes constantly on iPhone 14. This is totally unusable. Fix your app before advertising it!! 😤",
    sentiment: 'negative',
    intent: 'complaint',
    priority: 'critical',
    suggested_reply:
      "We're really sorry to hear this — that's not the experience we want for you at all. We've identified a bug affecting some iPhone 14 devices and our engineering team is deploying a fix today. Please DM us your account email so we can personally ensure your experience is resolved, and extend your trial as an apology. Thank you for the feedback — it genuinely helps us improve 🙏",
    reply_status: 'pending',
    created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-comment-4',
    post_id: 'demo-post-2',
    platform: 'linkedin',
    author: 'Dr. Sarah Chen',
    author_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
    content: "Fascinating application of ML to fitness adherence. Would love to see the peer-reviewed research backing the HRV-based personalization. Do you have any published papers?",
    sentiment: 'neutral',
    intent: 'question',
    priority: 'high',
    suggested_reply:
      "Great question, Dr. Chen! We're currently finalizing a study with Stanford's Human Performance Lab — expected publication Q4. In the meantime, I'd be happy to share our internal white paper and the academic research we built on. I'll send you a connection request and DM the details. Would love your expert perspective on our methodology!",
    reply_status: 'draft',
    created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-comment-5',
    post_id: 'demo-post-3',
    platform: 'x',
    author: 'techbro_fit',
    author_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=techbro',
    content: 'RT @NovaFit: We analyzed 2.4M workouts... this is exactly the data-driven approach fitness has needed. How accurate is your HRV model?',
    sentiment: 'positive',
    intent: 'question',
    priority: 'medium',
    suggested_reply:
      "Great question! Our HRV model achieves 87% accuracy in predicting optimal training load vs. 52% for static periodization models. It improves further the more you use it — after 30 days of data it becomes highly personalized to your physiology. Happy to share the technical deep-dive 🧪",
    reply_status: 'approved',
    created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-comment-6',
    post_id: 'demo-post-1',
    platform: 'instagram',
    author: 'buy_followers_cheap',
    author_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=spam',
    content: '🔥🔥 GET 10K FOLLOWERS FOR $5!! DM US NOW!! 🔥🔥',
    sentiment: 'neutral',
    intent: 'spam',
    priority: 'low',
    suggested_reply: '[SPAM — No reply needed]',
    reply_status: 'rejected',
    created_at: new Date(Date.now() - 14 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-comment-7',
    post_id: 'demo-post-4',
    platform: 'instagram',
    author: 'fitness_curious',
    author_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=curious',
    content: 'How much does it cost after the free trial? Worth it for a beginner?',
    sentiment: 'neutral',
    intent: 'purchase',
    priority: 'high',
    suggested_reply:
      "Hi! NovaFit is $9.99/month after the 30-day free trial (no credit card needed to start). For beginners, it's actually our most popular user group — the AI is designed to meet you exactly where you are and build up safely. Many of our users start as total beginners and see measurable results within the first 3 weeks! Give the free trial a go, you have nothing to lose 😊",
    reply_status: 'draft',
    created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
];

// ---- Agent Events ----

export const DEMO_AGENT_EVENTS: AgentEvent[] = [
  {
    id: 'event-1',
    campaign_id: 'demo-camp-1',
    stage: 'understand_goal',
    agent: 'OrchestratorAgent',
    message: 'Campaign goal received: "Launch AI fitness coach and drive 5,000 downloads"',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'event-2',
    campaign_id: 'demo-camp-1',
    stage: 'load_brand',
    agent: 'BrandAgent',
    message: 'Brand Brain loaded: NovaFit — Fitness Technology. 5 content pillars active.',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 2000).toISOString(),
  },
  {
    id: 'event-3',
    campaign_id: 'demo-camp-1',
    stage: 'analyze_performance',
    agent: 'AnalyticsAgent',
    message: 'Historical analysis complete. Educational Reels: +2.1× reach vs static posts. Peak time: 7am & 7pm.',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 5000).toISOString(),
  },
  {
    id: 'event-4',
    campaign_id: 'demo-camp-1',
    stage: 'create_strategy',
    agent: 'StrategyAgent',
    message: 'Campaign strategy generated. 40% educational, 25% product, 20% social proof. 3 platforms.',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 12000).toISOString(),
  },
  {
    id: 'event-5',
    campaign_id: 'demo-camp-1',
    stage: 'generate_content',
    agent: 'ContentAgent',
    message: '12 platform-specific posts generated across Instagram, LinkedIn, and X.',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 25000).toISOString(),
  },
  {
    id: 'event-6',
    campaign_id: 'demo-camp-1',
    stage: 'score_content',
    agent: 'ScoringAgent',
    message: 'All posts scored. Average score: 89/100. 2 posts flagged for improvement.',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 30000).toISOString(),
  },
  {
    id: 'event-7',
    campaign_id: 'demo-camp-1',
    stage: 'optimize_schedule',
    agent: 'SchedulingAgent',
    message: 'Optimal posting schedule created. Peak slots identified: Mon/Wed/Fri 7am, 12pm, 7pm.',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 35000).toISOString(),
  },
  {
    id: 'event-8',
    campaign_id: 'demo-camp-1',
    stage: 'human_review',
    agent: 'OrchestratorAgent',
    message: 'Campaign ready for human review. Awaiting approval before scheduling.',
    created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'event-9',
    campaign_id: 'demo-camp-1',
    stage: 'monitoring',
    agent: 'AnalyticsAgent',
    message: 'Campaign live. Monitoring engagement. Post 1 (Instagram Reel) performing above average: 8.2% engagement rate.',
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'event-10',
    campaign_id: 'demo-camp-1',
    stage: 'learning',
    agent: 'LearningAgent',
    message: 'Insight: Educational Reels generating 2.1× the reach of product promotion posts. Adjusting strategy for next campaign.',
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

// ---- Learning Report ----

export const DEMO_LEARNING_REPORT: LearningReport = {
  period: 'Last 30 days',
  insights: [
    {
      id: 'insight-1',
      content_type: 'reel',
      metric: 'reach',
      performance: 21400,
      benchmark: 10200,
      delta: 109.8,
      recommendation: 'Increase Educational Reels from 2x/week to 4x/week',
      confidence: 94,
    },
    {
      id: 'insight-2',
      content_type: 'carousel',
      metric: 'saves',
      performance: 842,
      benchmark: 401,
      delta: 109.9,
      recommendation: 'Educational carousels drive 2.1× saves — prioritize "tips" carousel format',
      confidence: 91,
    },
    {
      id: 'insight-3',
      content_type: 'image',
      metric: 'engagement_rate',
      performance: 2.1,
      benchmark: 6.48,
      delta: -67.6,
      recommendation: 'Reduce static promotional images by 40% — replace with short-form video',
      confidence: 88,
    },
    {
      id: 'insight-4',
      content_type: 'article',
      metric: 'clicks',
      performance: 1840,
      benchmark: 920,
      delta: 100,
      recommendation: 'LinkedIn articles with data storytelling driving 2× CTR — expand to 3x/week',
      confidence: 87,
    },
    {
      id: 'insight-5',
      content_type: 'thread',
      metric: 'shares',
      performance: 312,
      benchmark: 185,
      delta: 68.6,
      recommendation: 'X threads with scientific data achieve 1.7× higher RT rate — use data hooks',
      confidence: 82,
    },
  ],
  strategy_adjustment: {
    increase: [
      { type: 'Educational Reels', by: 30, reason: '+2.1× reach vs promotional content' },
      { type: 'Data Carousels', by: 20, reason: '+109% saves vs other formats' },
      { type: 'LinkedIn Articles', by: 50, reason: '+100% CTR with data storytelling' },
    ],
    decrease: [
      { type: 'Static Promotional Images', by: 40, reason: '67.6% below average engagement rate' },
      { type: 'Generic Motivational Posts', by: 25, reason: 'Below-average saves and shares' },
    ],
    new_content: [
      { type: 'Behind-the-Science Reels', reason: 'Emerging opportunity: STEM audience segment growing +180% on Instagram' },
      { type: 'User Transformation Carousels', reason: 'Social proof format showing 3× conversion lift in beta test' },
    ],
  },
  generated_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  is_demo: true,
};
