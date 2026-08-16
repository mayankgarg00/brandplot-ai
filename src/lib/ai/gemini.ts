// ============================================================
// Gemini AI Client — server-side only
// Falls back gracefully when key is not configured
// ============================================================

import { GoogleGenerativeAI } from '@google/generative-ai';

let client: GoogleGenerativeAI | null = null;

export function getGeminiClient(): GoogleGenerativeAI | null {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  if (!client) {
    client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return client;
}

export async function generateWithGemini(
  prompt: string,
  modelName: 'gemini-1.5-flash' | 'gemini-1.5-pro' = 'gemini-1.5-flash'
): Promise<string | null> {
  const ai = getGeminiClient();
  if (!ai) {
    console.warn('[Gemini] API key not configured — returning null (Demo Mode will handle)');
    return null;
  }

  try {
    const model = ai.getGenerativeModel({ model: modelName });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (err) {
    console.error('[Gemini] Generation error:', err);
    return null;
  }
}

export async function generateStructuredWithGemini<T>(
  prompt: string,
  fallback: T,
  modelName: 'gemini-1.5-flash' | 'gemini-1.5-pro' = 'gemini-1.5-flash'
): Promise<T> {
  const text = await generateWithGemini(prompt, modelName);
  if (!text) return fallback;

  try {
    // Extract JSON from markdown code blocks if present
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/) || text.match(/(\{[\s\S]*\})/);
    const jsonStr = jsonMatch ? jsonMatch[1] : text;
    return JSON.parse(jsonStr.trim()) as T;
  } catch {
    console.error('[Gemini] Failed to parse JSON response:', text.substring(0, 200));
    return fallback;
  }
}
