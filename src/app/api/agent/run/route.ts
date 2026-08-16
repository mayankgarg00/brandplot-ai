import { NextRequest } from 'next/server';
import { runCampaignOrchestrator } from '@/lib/agents/orchestrator';
import type { Platform } from '@/lib/types';

export const runtime = 'nodejs';
export const maxDuration = 120;

export async function POST(req: NextRequest) {
  const { goal, platforms, brandId } = await req.json();

  if (!goal || !platforms?.length) {
    return Response.json({ error: 'Goal and platforms are required' }, { status: 400 });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      function send(data: Record<string, unknown>) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      }

      try {
        const result = await runCampaignOrchestrator(
          goal,
          brandId || 'demo',
          platforms as Platform[],
          {
            onEvent: (event) => send({ type: 'event', event }),
            onStageChange: (stage) => send({ type: 'stage', stage }),
          }
        );

        send({ type: 'complete', state: result });
      } catch (err) {
        send({
          type: 'error',
          message: err instanceof Error ? err.message : 'Campaign generation failed',
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
