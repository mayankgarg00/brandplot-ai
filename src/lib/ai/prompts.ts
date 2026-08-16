// ============================================================
// All AI Prompt Templates
// ============================================================

import type { BrandBrain, Campaign, GeneratedPost, Platform } from '@/lib/types';

export function brandBrainPrompt(brand: Partial<BrandBrain>): string {
  return `
You are a senior brand strategist. Analyze this brand and produce a concise AI-powered brand summary.

Brand Data:
- Name: ${brand.name}
- Industry: ${brand.industry}
- Description: ${brand.description}
- Target Audience: ${brand.audience}
- Tone: ${brand.tone?.join(', ')}
- Personality: ${brand.personality?.join(', ')}
- Values: ${brand.values?.join(', ')}
- Products: ${brand.products?.join(', ')}
- Services: ${brand.services?.join(', ')}
- Goals: ${brand.goals?.join(', ')}
- Content Pillars: ${brand.content_pillars?.join(', ')}
- Preferred Vocabulary: ${brand.preferred_vocabulary?.join(', ')}
- Forbidden Vocabulary: ${brand.forbidden_vocabulary?.join(', ')}

Produce a 3-4 sentence brand summary that captures the essence of this brand for use in AI content generation.
The summary should guide tone, vocabulary, content approach, and audience targeting.
Be specific and actionable, not generic.

Return ONLY the summary paragraph, no headers or labels.
`.trim();
}

export function strategyPrompt(
  goal: string,
  brand: BrandBrain,
  analyticsContext: string
): string {
  return `
You are a senior social media strategist. Create a detailed campaign strategy.

GOAL: ${goal}

BRAND CONTEXT:
- Name: ${brand.name}
- Industry: ${brand.industry}
- Audience: ${brand.audience}
- Tone: ${brand.tone?.join(', ')}
- Content Pillars: ${brand.content_pillars?.join(', ')}
- Brand Summary: ${brand.ai_summary}

PERFORMANCE CONTEXT:
${analyticsContext}

Return a JSON object matching this exact schema:
{
  "objective": "string — specific measurable campaign objective",
  "audience": "string — precise target audience for this campaign",
  "content_pillars": ["array of 3-5 content pillars"],
  "platform_strategy": {
    "instagram": {
      "primary_format": "reel|carousel|image|story",
      "secondary_formats": ["array"],
      "tone": "string",
      "posting_times": ["HH:MM", "HH:MM"]
    },
    "linkedin": {
      "primary_format": "article|text",
      "secondary_formats": ["array"],
      "tone": "string",
      "posting_times": ["HH:MM"]
    },
    "x": {
      "primary_format": "thread|text",
      "secondary_formats": ["array"],
      "tone": "string",
      "posting_times": ["HH:MM"]
    }
  },
  "posting_frequency": {
    "instagram": "string",
    "linkedin": "string",
    "x": "string"
  },
  "content_mix": [
    {"type": "string", "percentage": number, "reason": "string"}
  ],
  "cta_strategy": "string",
  "rationale": "string — 2-3 sentences explaining the strategic reasoning"
}
`.trim();
}

export function contentPrompt(
  platform: Platform,
  strategy: Campaign['strategy'],
  brand: BrandBrain,
  contentType: string
): string {
  const platformGuidelines: Record<string, string> = {
    instagram: 'Instagram: Visual-first. Hook in first line. 8-15 hashtags. Emojis welcome. Max 2200 chars caption.',
    linkedin: 'LinkedIn: Professional but human. Data and insights valued. Minimal hashtags (3-5). No emojis in body.',
    x: 'X/Twitter: Punchy. Strong hook. Thread format allowed. 2-3 hashtags max. Conversational.',
    demo: 'Demo: Standard format for demonstration purposes.',
  };

  return `
You are an expert social media content creator for ${brand.name}.

BRAND CONTEXT:
- Brand: ${brand.name} (${brand.industry})
- Audience: ${brand.audience}
- Tone: ${brand.tone?.join(', ')}
- Values: ${brand.values?.join(', ')}
- Brand Summary: ${brand.ai_summary}
- Preferred words: ${brand.preferred_vocabulary?.join(', ')}
- NEVER use: ${brand.forbidden_vocabulary?.join(', ')}

CAMPAIGN:
- Objective: ${strategy?.objective}
- Content Pillars: ${strategy?.content_pillars?.join(', ')}
- CTA Strategy: ${strategy?.cta_strategy}

PLATFORM: ${platform.toUpperCase()}
CONTENT TYPE: ${contentType}
${platformGuidelines[platform] || platformGuidelines.demo}

Generate ONE high-quality ${contentType} post for ${platform}.

Return JSON matching this schema:
{
  "platform": "${platform}",
  "content_type": "${contentType}",
  "hook": "string — the first line / opening that stops scrolling",
  "caption": "string — full post body text",
  "hashtags": ["array of hashtags WITHOUT #"],
  "cta": "string — call to action text",
  "creative_concept": "string — visual/design concept description for the designer"
}

Make the content UNIQUE and highly specific to ${brand.name}. Do NOT use generic fitness content.
`.trim();
}

export function scoringPrompt(post: Partial<GeneratedPost>, brand: BrandBrain): string {
  return `
You are a content quality assessor for social media. Score this post.

BRAND:
- Name: ${brand.name}
- Tone: ${brand.tone?.join(', ')}
- Audience: ${brand.audience}
- Values: ${brand.values?.join(', ')}

POST:
Platform: ${post.platform}
Content Type: ${post.content_type}
Hook: ${post.hook}
Caption: ${post.caption}
Hashtags: ${post.hashtags?.join(', ')}
CTA: ${post.cta}

Score each dimension 0-100 and provide 2-3 specific improvements.

Return JSON:
{
  "overall": number,
  "brand_alignment": number,
  "audience_relevance": number,
  "hook_strength": number,
  "platform_fit": number,
  "cta_quality": number,
  "engagement_potential": number,
  "improvements": ["string", "string", "string"]
}
`.trim();
}

export function schedulingPrompt(
  platform: Platform,
  contentType: string,
  audienceProfile: string,
  historicalData: string
): string {
  return `
You are a social media scheduling expert. Recommend the optimal posting time.

Platform: ${platform}
Content Type: ${contentType}
Audience: ${audienceProfile}
Historical Performance Data: ${historicalData}

Return JSON:
{
  "recommended_time": "ISO datetime string for the next optimal slot",
  "day_of_week": "Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday",
  "hour": number (0-23),
  "confidence": number (0-100),
  "reason": "string — specific explanation for this time recommendation"
}
`.trim();
}

export function engagementPrompt(
  comment: string,
  platform: Platform,
  brand: BrandBrain,
  postContext: string
): string {
  return `
You are the community manager for ${brand.name}.

Brand voice: ${brand.tone?.join(', ')}
Platform: ${platform}
Post context: ${postContext}

Comment to analyze and respond to:
"${comment}"

Analyze and respond in JSON:
{
  "sentiment": "positive|neutral|negative",
  "intent": "question|praise|complaint|purchase|feedback|spam|other",
  "priority": "low|medium|high|critical",
  "suggested_reply": "string — natural, brand-appropriate reply that sounds human",
  "reasoning": "string — why this classification and response approach"
}

Rules:
- Never respond to spam (set suggested_reply to "[SPAM — No reply needed]")
- Complaints get empathetic, solution-focused responses
- Questions get clear, helpful answers
- Purchase intent gets a clear, non-pushy CTA
- Keep replies authentic to the ${brand.tone?.join('/')} brand voice
`.trim();
}

export function analyticsInsightPrompt(
  metrics: Record<string, number>,
  previousMetrics: Record<string, number>,
  topPosts: string
): string {
  return `
You are a social media analytics expert. Generate 3-5 actionable insights from this data.

CURRENT PERIOD METRICS:
${JSON.stringify(metrics, null, 2)}

PREVIOUS PERIOD METRICS:
${JSON.stringify(previousMetrics, null, 2)}

TOP PERFORMING POSTS:
${topPosts}

Return JSON array of insights:
[
  {
    "id": "unique-id",
    "type": "opportunity|warning|achievement",
    "title": "string — short insight title",
    "description": "string — specific data-backed observation",
    "metric": "string — the key metric",
    "change": number (percentage change),
    "recommendation": "string — specific actionable next step"
  }
]
`.trim();
}

export function learningPrompt(
  contentPerformance: Record<string, number>,
  platformBreakdown: Record<string, number>,
  topContent: string,
  bottomContent: string
): string {
  return `
You are an AI learning system for social media strategy. Analyze performance and produce recommendations.

CONTENT TYPE PERFORMANCE (engagement rate):
${JSON.stringify(contentPerformance, null, 2)}

PLATFORM BREAKDOWN:
${JSON.stringify(platformBreakdown, null, 2)}

TOP PERFORMING CONTENT:
${topContent}

BOTTOM PERFORMING CONTENT:
${bottomContent}

Return JSON:
{
  "insights": [
    {
      "id": "string",
      "content_type": "string",
      "metric": "string",
      "performance": number,
      "benchmark": number,
      "delta": number (percentage difference from benchmark),
      "recommendation": "string — specific, actionable",
      "confidence": number (0-100)
    }
  ],
  "strategy_adjustment": {
    "increase": [{"type": "string", "by": number, "reason": "string"}],
    "decrease": [{"type": "string", "by": number, "reason": "string"}],
    "new_content": [{"type": "string", "reason": "string"}]
  }
}
`.trim();
}
