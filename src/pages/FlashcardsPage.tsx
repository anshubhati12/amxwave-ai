import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileUp,
  Layers,
  Loader2,
  RotateCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { Flashcard, FlashcardDeck } from '../types';
import { extractJsonFromAiText, generateAiResponse } from '../services/ai/aiService';
import { parseUploadedDocument } from '../services/fileParser';
import { getFlashcardDecks, saveFlashcardDecks } from '../services/storage';
import { useNavigation } from '../context/NavigationContext';
import { trackEvent } from '../services/analytics';

const STARTER_DECK: FlashcardDeck = {
  id: 'deck_starter_cs',
  title: 'Core CSE Quick Revision',
  topic: 'OS / DBMS / DSA',
  createdAt: new Date().toISOString(),
  cards: [
    { id: 'c1', topic: 'DBMS', difficulty: 'Easy', question: 'What does ACID stand for in database transactions?', answer: 'Atomicity, Consistency, Isolation, and Durability — guarantees that protect data integrity even during crashes or concurrency.' },
    { id: 'c2', topic: 'OS', difficulty: 'Medium', question: 'What is thrashing in virtual memory?', answer: 'When a system spends more time swapping pages between RAM and disk than executing instructions because working sets exceed physical frames.' },
    { id: 'c3', topic: 'DSA', difficulty: 'Medium', question: 'Why is sliding window invalid on subarray-sum problems with negative numbers?', answer: 'Because shrinking or expanding the window no longer changes the sum monotonically; use Prefix Sum + Hash Map instead.' },
    { id: 'c4', topic: 'CN', difficulty: 'Easy', question: 'Why is TCP preferred over UDP for HTTP/1.1 & HTTP/2?', answer: 'TCP guarantees reliable, ordered delivery with retransmission and congestion control. (HTTP/3 moves reliability into QUIC over UDP.)' },
  ],
};

export const FlashcardsPage: React.FC = () => {
  const { consumeFlashcardHandoff } = useNavigation();
  const fileRef = useRef<HTMLInputElement>(null);

  const [decks, setDecks] = useState<FlashcardDeck[]>(() => {
    const saved = getFlashcardDecks();
    return saved.length > 0 ? saved : [STARTER_DECK];
  });
  const [activeDeckId, setActiveDeckId] = useState<string>(() => decks[0]?.id || STARTER_DECK.id);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [revisionOnly, setRevisionOnly] = useState(false);

  // Generator state
  const [topic, setTopic] = useState('');
  const [sourceText, setSourceText] = useState('');
  const [cardCount, setCardCount] = useState(6);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    saveFlashcardDecks(decks);
  }, [decks]);

  useEffect(() => {
    const handoff = consumeFlashcardHandoff();
    if (handoff) {
      setTopic(handoff.topic);
      setSourceText(handoff.sourceText.slice(0, 12000));
    }
  }, [consumeFlashcardHandoff]);

  const activeDeck = decks.find((d) => d.id === activeDeckId) || decks[0];
  const visibleCards = activeDeck
    ? activeDeck.cards.filter((c) => (!revisionOnly ? true : !c.mastered || c.needsReview))
    : [];
  const currentCard = visibleCards[cardIdx] || visibleCards[0] || null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const parsed = await parseUploadedDocument(file);
      if (!topic) setTopic(file.name.replace(/\.[^.]+$/, ''));
      setSourceText(parsed.text.slice(0, 15000));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse document.');
    } finally {
      e.target.value = '';
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() && !sourceText.trim()) {
      setError('Enter a topic/chapter or paste/upload notes first.');
      return;
    }
    setError(null);
    setGenerating(true);

    const prompt = `Generate exactly ${cardCount} high-yield engineering study flashcards.
Topic/Chapter: ${topic.trim() || 'Engineering notes'}
${sourceText.trim() ? `Source Notes:\n"""\n${sourceText.trim().slice(0, 14000)}\n"""` : ''}

Return ONLY valid JSON array with this exact shape:
[
  {
    "question": "<clear active-recall question>",
    "answer": "<concise accurate technical answer>",
    "difficulty": "Easy" | "Medium" | "Hard",
    "topic": "<subtopic>"
  }
]`;

    try {
      const res = await generateAiResponse({
        task: 'flashcards',
        prompt,
        systemInstruction:
          'You create crisp active-recall engineering flashcards grounded in the provided topic or notes. Output pure JSON array only.',
        maxOutputTokens: 1600,
      });

      const parsed = extractJsonFromAiText<Array<{ question: string; answer: string; difficulty?: string; topic?: string }>>(res.text);
      if (!parsed || !Array.isArray(parsed) || parsed.length === 0) {
        throw new Error('Could not parse generated flashcards. Try simplifying the source text and retry.');
      }

      const newCards: Flashcard[] = parsed.map((c, i): Flashcard => ({
        id: `fc_${Date.now()}_${i}`,
        question: String(c.question || '').trim(),
        answer: String(c.answer || '').trim(),
        topic: String(c.topic || topic || 'General').slice(0, 40),
        difficulty: c.difficulty === 'Hard' ? 'Hard' : c.difficulty === 'Medium' ? 'Medium' : 'Easy',
        mastered: false,
        needsReview: false,
      })).filter((c) => c.question && c.answer);

      const newDeck: FlashcardDeck = {
        id: `deck_${Date.now()}`,
        title: topic.trim() || 'Generated Deck',
        topic: topic.trim() || 'Engineering Notes',
        createdAt: new Date().toISOString(),
        cards: newCards,
      };

      setDecks((prev) => [newDeck, ...prev]);
      setActiveDeckId(newDeck.id);
      setCardIdx(0);
      setFlipped(false);
      setRevisionOnly(false);
      trackEvent('flashcards', 'flashcards', newDeck.topic);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Flashcard generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const markCard = (status: 'mastered' | 'review') => {
    if (!activeDeck || !currentCard) return;
    setDecks((prev) =>
      prev.map((d) =>
        d.id !== activeDeck.id
          ? d
          : {
              ...d,
              cards: d.cards.map((c) =>
                c.id !== currentCard.id
                  ? c
                  : {
                      ...c,
                      mastered: status === 'mastered',
                      needsReview: status === 'review',
                    },
              ),
            },
      ),
    );
    setFlipped(false);
    setCardIdx((i) => (i + 1 < visibleCards.length ? i + 1 : 0));
  };

  const deleteDeck = (id: string) => {
    const remaining = decks.filter((d) => d.id !== id);
    const next = remaining.length > 0 ? remaining : [STARTER_DECK];
    setDecks(next);
    setActiveDeckId(next[0].id);
    setCardIdx(0);
    setFlipped(false);
  };

  const masteredCount = activeDeck ? activeDeck.cards.filter((c) => c.mastered).length : 0;

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-amx-text">
          AI Flashcards Studio
        </h1>
        <p className="text-sm text-amx-muted mt-1">
          Generate active-recall flip decks from uploaded PDF/DOCX/PPTX notes, summaries, or subject chapters.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Generator + Decks */}
        <div className="xl:col-span-5 space-y-4">
          <form onSubmit={handleGenerate} className="rounded-2xl border border-amx-border bg-amx-surface p-5 space-y-3.5">
            <h2 className="font-display text-base font-bold text-amx-text inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amx-cyan" />
              Generate New Flashcard Deck
            </h2>

            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.docx,.pptx,.txt,.md"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-dashed border-amx-border hover:border-amx-cyan/60 bg-amx-bg/50 px-3 py-2.5 text-xs font-medium text-amx-muted hover:text-amx-text transition-colors"
            >
              <FileUp className="h-4 w-4 text-amx-cyan" />
              Upload PDF / DOCX / PPTX / TXT notes
            </button>

            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Topic or chapter (e.g., OS Deadlocks)"
                className="col-span-2 rounded-xl border border-amx-border bg-amx-bg px-3 py-2 text-sm text-amx-text focus:border-amx-cyan"
              />
              <select
                value={cardCount}
                onChange={(e) => setCardCount(Number(e.target.value))}
                className="rounded-xl border border-amx-border bg-amx-bg px-2.5 py-2 text-xs text-amx-text focus:border-amx-cyan"
                aria-label="Number of flashcards"
              >
                <option value={4}>4 cards</option>
                <option value={6}>6 cards</option>
                <option value={8}>8 cards</option>
                <option value={10}>10 cards</option>
              </select>
            </div>

            <textarea
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              rows={4}
              placeholder="Optional: paste notes, definitions, or AI-generated summary..."
              className="w-full rounded-xl border border-amx-border bg-amx-bg px-3 py-2 text-xs text-amx-text focus:border-amx-cyan"
            />

            <button
              type="submit"
              disabled={generating}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amx-cyan to-amx-indigo px-4 py-2.5 text-sm font-semibold text-slate-950 hover:opacity-90 disabled:opacity-50"
            >
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Layers className="h-4 w-4" />}
              {generating ? 'Generating Deck...' : 'Generate Flashcards'}
            </button>

            {error && (
              <div className="rounded-xl border border-amx-rose/40 bg-amx-rose/10 p-2.5 text-xs text-amx-rose flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </form>

          {/* Deck List */}
          <div className="rounded-2xl border border-amx-border bg-amx-surface p-4 space-y-2">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-amx-muted">
              Your Decks ({decks.length})
            </h3>
            <div className="space-y-1.5 max-h-60 overflow-y-auto">
              {decks.map((d) => {
                const active = d.id === activeDeck?.id;
                const mastered = d.cards.filter((c) => c.mastered).length;
                return (
                  <div
                    key={d.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
                      active ? 'border-amx-cyan bg-amx-cyan/10' : 'border-amx-border/70 bg-amx-bg/40'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveDeckId(d.id);
                        setCardIdx(0);
                        setFlipped(false);
                      }}
                      className="text-left min-w-0 flex-1"
                    >
                      <div className="text-xs font-semibold text-amx-text truncate">{d.title}</div>
                      <div className="text-[11px] text-amx-muted">
                        {mastered}/{d.cards.length} mastered · {d.topic}
                      </div>
                    </button>
                    {decks.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deleteDeck(d.id)}
                        className="p-1 text-amx-muted hover:text-amx-rose"
                        aria-label={`Delete ${d.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Interactive 3D Flip Stage */}
        <div className="xl:col-span-7 flex flex-col justify-between rounded-2xl border border-amx-border bg-amx-surface p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-amx-text">{activeDeck?.title}</h2>
              <p className="text-xs text-amx-muted">
                Mastered {masteredCount} of {activeDeck?.cards.length || 0} cards
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-amx-muted cursor-pointer select-none">
              <input
                type="checkbox"
                checked={revisionOnly}
                onChange={(e) => {
                  setRevisionOnly(e.target.checked);
                  setCardIdx(0);
                  setFlipped(false);
                }}
                className="rounded border-amx-border accent-cyan-400"
              />
              Revision mode (unmastered only)
            </label>
          </div>

          {currentCard ? (
            <>
              <div className="amx-perspective w-full min-h-[280px]">
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className={`amx-card-inner w-full min-h-[280px] text-left ${flipped ? 'is-flipped' : ''}`}
                  aria-label="Flip flashcard"
                >
                  {/* Front */}
                  <div className="amx-card-face absolute inset-0 rounded-2xl border border-amx-cyan/40 bg-gradient-to-br from-amx-elevated to-amx-bg p-7 flex flex-col justify-between shadow-lg">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="rounded-full bg-amx-cyan/15 text-amx-cyan px-2.5 py-0.5 font-semibold">
                        {currentCard.topic}
                      </span>
                      <span className="rounded-full border border-amx-border px-2.5 py-0.5 text-amx-muted">
                        {currentCard.difficulty}
                      </span>
                    </div>
                    <p className="font-display text-xl sm:text-2xl font-bold text-amx-text leading-snug text-center my-4">
                      {currentCard.question}
                    </p>
                    <div className="text-center text-xs text-amx-muted inline-flex items-center justify-center gap-1.5">
                      <RotateCw className="h-3.5 w-3.5" />
                      Click card to reveal answer
                    </div>
                  </div>

                  {/* Back */}
                  <div className="amx-card-face amx-card-back absolute inset-0 rounded-2xl border border-amx-emerald/40 bg-gradient-to-br from-amx-emerald/10 via-amx-surface to-amx-bg p-7 flex flex-col justify-between shadow-lg">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-amx-emerald font-semibold uppercase tracking-wider">Answer</span>
                      <span className="text-amx-muted">{cardIdx + 1} / {visibleCards.length}</span>
                    </div>
                    <p className="text-sm sm:text-base text-amx-text leading-relaxed text-center my-4">
                      {currentCard.answer}
                    </p>
                    <div className="text-center text-xs text-amx-muted">Click to flip back</div>
                  </div>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFlipped(false);
                      setCardIdx((i) => (i - 1 + visibleCards.length) % visibleCards.length);
                    }}
                    className="rounded-xl border border-amx-border bg-amx-elevated p-2 text-amx-text hover:border-amx-cyan/50"
                    aria-label="Previous card"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="font-mono text-xs text-amx-muted">
                    {cardIdx + 1} / {visibleCards.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setFlipped(false);
                      setCardIdx((i) => (i + 1) % visibleCards.length);
                    }}
                    className="rounded-xl border border-amx-border bg-amx-elevated p-2 text-amx-text hover:border-amx-cyan/50"
                    aria-label="Next card"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => markCard('review')}
                    className="rounded-xl border border-amx-amber/40 bg-amx-amber/10 px-3.5 py-2 text-xs font-semibold text-amx-amber hover:bg-amx-amber/20"
                  >
                    Needs Review
                  </button>
                  <button
                    type="button"
                    onClick={() => markCard('mastered')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amx-emerald px-3.5 py-2 text-xs font-semibold text-slate-950 hover:opacity-90"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Got It!
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="py-20 text-center space-y-2">
              <CheckCircle2 className="h-8 w-8 text-amx-emerald mx-auto" />
              <p className="font-display text-base font-bold text-amx-text">All cards mastered!</p>
              <p className="text-xs text-amx-muted">Disable revision mode to review the complete deck again.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
