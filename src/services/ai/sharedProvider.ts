// AMXWAVE AI Server-Side Provider (calls our protected Vercel serverless backend).
// Exclusively uses the website owner's server-side GEMINI_API_KEY.

import type { AiGenerateOptions, AiProviderAdapter, SharedStatus } from './types';
import type { AiResponse } from '../../types';
import { getSessionId } from '../storage';

export async function fetchSharedAiStatus(): Promise<SharedStatus> {
  const res = await fetch('/api/ai/status', {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error('Could not reach AMXWAVE AI backend status.');
  }
  return (await res.json()) as SharedStatus;
}

function parseSseBuffer(
  buffer: string,
  onEvent: (event: string, data: string) => void,
): string {
  const blocks = buffer.split('\n\n');
  const remainder = blocks.pop() ?? '';
  for (const block of blocks) {
    let eventName = 'message';
    const dataLines: string[] = [];
    for (const line of block.split('\n')) {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trim());
      }
    }
    if (dataLines.length > 0) {
      onEvent(eventName, dataLines.join('\n'));
    }
  }
  return remainder;
}

export const sharedProvider: AiProviderAdapter = {
  mode: 'shared',
  label: 'Powered by AMXWAVE AI',

  async generate(options: AiGenerateOptions): Promise<AiResponse> {
    const wantStream = Boolean(options.stream && options.onDelta);

    const res = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: wantStream ? 'text/event-stream' : 'application/json',
      },
      body: JSON.stringify({
        task: options.task,
        prompt: options.prompt,
        systemInstruction: options.systemInstruction,
        maxOutputTokens: options.maxOutputTokens,
        stream: wantStream,
        sessionId: getSessionId(),
      }),
      signal: options.signal,
    });

    if (!res.ok) {
      let message = 'AMXWAVE AI could not complete your request right now.';
      try {
        const errJson = (await res.json()) as { error?: string };
        if (errJson?.error) message = errJson.error;
      } catch {
        // Fallback safe message
      }
      throw new Error(message);
    }

    if (wantStream && res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullText = '';
      let finalMeta: Partial<AiResponse> = {};
      let streamError: string | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        buffer = parseSseBuffer(buffer, (event, rawData) => {
          try {
            const parsed = JSON.parse(rawData) as Record<string, unknown>;
            if (event === 'delta' && typeof parsed.text === 'string') {
              fullText += parsed.text;
              options.onDelta?.(parsed.text);
            } else if (event === 'done') {
              finalMeta = {
                usage: parsed.usage as AiResponse['usage'],
                remainingMin: parsed.remainingMin as number | undefined,
                remainingDay: parsed.remainingDay as number | undefined,
              };
            } else if (event === 'error' && typeof parsed.error === 'string') {
              streamError = parsed.error;
            }
          } catch {
            // Ignore malformed SSE fragment
          }
        });
      }

      if (streamError) {
        throw new Error(streamError);
      }

      return {
        text: fullText,
        provider: 'shared',
        label: 'Powered by AMXWAVE AI',
        ...finalMeta,
      };
    }

    const data = (await res.json()) as AiResponse;
    return {
      text: data.text || '',
      provider: 'shared',
      label: data.label || 'Powered by AMXWAVE AI',
      usage: data.usage,
      remainingMin: data.remainingMin,
      remainingDay: data.remainingDay,
    };
  },
};
