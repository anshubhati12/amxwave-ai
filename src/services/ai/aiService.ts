// SINGLE centralized AI service interface for ALL AMXWAVE AI features:
// - Student Assistant
// - Notes Summarizer
// - Flashcards Generator
// - Roadmap Generator
// - DSA & Code Coach
// - Interview Practice
//
// Exclusively routes through the owner-controlled server-side Gemini API (/api/ai/generate).

import type { AiResponse } from '../../types';
import type { AiGenerateOptions } from './types';
import { sharedProvider } from './sharedProvider';

function redactPotentialSecrets(message: string): string {
  return message
    .replace(/AIza[0-9A-Za-z\-_]{16,}/g, '[REDACTED_KEY]')
    .replace(/AQ\.[0-9A-Za-z\-_.]{20,}/g, '[REDACTED_KEY]')
    .replace(/ya29\.[0-9A-Za-z\-_]+/g, '[REDACTED_TOKEN]');
}

export function getActiveProviderLabel(): string {
  return 'Powered by AMXWAVE AI';
}

export async function generateAiResponse(options: AiGenerateOptions): Promise<AiResponse> {
  try {
    return await sharedProvider.generate(options);
  } catch (err) {
    const raw = err instanceof Error ? err.message : 'Unable to complete the AI request.';
    throw new Error(redactPotentialSecrets(raw));
  }
}

// Helper to parse JSON cleanly from AI structured-text outputs
export function extractJsonFromAiText<T>(text: string): T | null {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
  try {
    return JSON.parse(candidate) as T;
  } catch {
    const firstBracket = Math.min(
      candidate.indexOf('{') >= 0 ? candidate.indexOf('{') : Infinity,
      candidate.indexOf('[') >= 0 ? candidate.indexOf('[') : Infinity,
    );
    const lastBracket = Math.max(candidate.lastIndexOf('}'), candidate.lastIndexOf(']'));
    if (Number.isFinite(firstBracket) && lastBracket > firstBracket) {
      try {
        return JSON.parse(candidate.slice(firstBracket, lastBracket + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}
