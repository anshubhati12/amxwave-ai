// Lightweight non-PII analytics helper.
// NEVER logs prompts, notes, code, or API secrets.

import { getSessionId } from './storage';

type AnalyticsEventType =
  | 'visit'
  | 'feature'
  | 'dsa_topic'
  | 'notes_summary'
  | 'interview'
  | 'flashcards';

export function trackEvent(type: AnalyticsEventType, feature: string, detail?: string): void {
  try {
    const payload = JSON.stringify({
      type,
      feature: feature.slice(0, 48),
      detail: detail ? detail.slice(0, 64) : undefined,
      sessionId: getSessionId(),
    });
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // Analytics failures never interrupt student learning
    });
  } catch {
    // Ignore
  }
}
