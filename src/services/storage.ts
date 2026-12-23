// Local browser storage for public student learning preferences & progress ONLY.
// NEVER use localStorage for authentication, admin credentials, or API secrets.

import type { ChatMessage, FlashcardDeck } from '../types';

const KEYS = {
  theme: 'amxwave:theme',
  sessionId: 'amxwave:session_id',
  dsaSolved: 'amxwave:dsa_solved',
  dsaBookmarked: 'amxwave:dsa_bookmarked',
  roadmapProgress: 'amxwave:roadmap_progress',
  flashcardDecks: 'amxwave:flashcard_decks',
  chatHistory: 'amxwave:chat_history',
  notesHistory: 'amxwave:notes_history',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable
  }
}

export function getSessionId(): string {
  try {
    let sid = sessionStorage.getItem(KEYS.sessionId);
    if (!sid) {
      sid = `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(KEYS.sessionId, sid);
    }
    return sid;
  } catch {
    return `s_mem_${Date.now().toString(36)}`;
  }
}

export function getStoredTheme(): 'dark' | 'light' {
  try {
    const val = localStorage.getItem(KEYS.theme);
    return val === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function setStoredTheme(theme: 'dark' | 'light'): void {
  try {
    localStorage.setItem(KEYS.theme, theme);
  } catch {
    // Ignore
  }
}

export function getSolvedDsaIds(): string[] {
  return safeRead<string[]>(KEYS.dsaSolved, []);
}

export function toggleSolvedDsaId(id: string): string[] {
  const current = new Set(getSolvedDsaIds());
  if (current.has(id)) current.delete(id);
  else current.add(id);
  const next = Array.from(current);
  safeWrite(KEYS.dsaSolved, next);
  return next;
}

export function getBookmarkedDsaIds(): string[] {
  return safeRead<string[]>(KEYS.dsaBookmarked, []);
}

export function toggleBookmarkedDsaId(id: string): string[] {
  const current = new Set(getBookmarkedDsaIds());
  if (current.has(id)) current.delete(id);
  else current.add(id);
  const next = Array.from(current);
  safeWrite(KEYS.dsaBookmarked, next);
  return next;
}

export function getRoadmapCompletedStages(): Record<string, string[]> {
  return safeRead<Record<string, string[]>>(KEYS.roadmapProgress, {});
}

export function toggleRoadmapStage(roadmapId: string, stageId: string): Record<string, string[]> {
  const all = getRoadmapCompletedStages();
  const set = new Set(all[roadmapId] || []);
  if (set.has(stageId)) set.delete(stageId);
  else set.add(stageId);
  const next = { ...all, [roadmapId]: Array.from(set) };
  safeWrite(KEYS.roadmapProgress, next);
  return next;
}

export function getFlashcardDecks(): FlashcardDeck[] {
  return safeRead<FlashcardDeck[]>(KEYS.flashcardDecks, []);
}

export function saveFlashcardDecks(decks: FlashcardDeck[]): void {
  safeWrite(KEYS.flashcardDecks, decks.slice(0, 30));
}

export function getChatHistory(): ChatMessage[] {
  return safeRead<ChatMessage[]>(KEYS.chatHistory, []);
}

export function saveChatHistory(messages: ChatMessage[]): void {
  safeWrite(KEYS.chatHistory, messages.slice(-60));
}

export interface SavedNoteSummary {
  id: string;
  subject: string;
  mode: string;
  sourceLabel: string;
  output: string;
  createdAt: string;
}

export function getNotesHistory(): SavedNoteSummary[] {
  return safeRead<SavedNoteSummary[]>(KEYS.notesHistory, []);
}

export function saveNotesHistory(items: SavedNoteSummary[]): void {
  safeWrite(KEYS.notesHistory, items.slice(0, 20));
}
