import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Lightbulb,
  Search,
  Sparkles,
} from 'lucide-react';
import { DSA_PATTERNS } from '../data/dsaPatterns';
import type { DsaPattern, DsaQuestion } from '../types';
import {
  getBookmarkedDsaIds,
  getSolvedDsaIds,
  toggleBookmarkedDsaId,
  toggleSolvedDsaId,
} from '../services/storage';
import { trackEvent } from '../services/analytics';
import { useNavigation } from '../context/NavigationContext';
import { CodeBlock } from '../components/ui/CodeBlock';

interface CustomDsaApiItem {
  id: string;
  patternId: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  summary: string;
  cppSolution?: string;
  timeComplexity?: string;
  spaceComplexity?: string;
}

const DIFFICULTY_STYLES: Record<string, string> = {
  Beginner: 'border-amx-emerald/40 bg-amx-emerald/10 text-amx-emerald',
  Intermediate: 'border-amx-amber/40 bg-amx-amber/10 text-amx-amber',
  Advanced: 'border-amx-rose/40 bg-amx-rose/10 text-amx-rose',
};

export const DsaEnginePage: React.FC = () => {
  const { openDrawer } = useNavigation();
  const [selectedPatternId, setSelectedPatternId] = useState<string>(DSA_PATTERNS[0].id);
  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [solvedIds, setSolvedIds] = useState<string[]>(() => getSolvedDsaIds());
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => getBookmarkedDsaIds());
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [customItems, setCustomItems] = useState<CustomDsaApiItem[]>([]);

  useEffect(() => {
    fetch('/api/content')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.dsa && Array.isArray(data.dsa)) setCustomItems(data.dsa);
      })
      .catch(() => {
        // Optional admin additions
      });
  }, []);

  const mergedPatterns = useMemo<DsaPattern[]>(() => {
    return DSA_PATTERNS.map((p) => {
      const extras: DsaQuestion[] = customItems
        .filter((c) => c.patternId === p.id)
        .map((c) => ({
          id: c.id,
          title: c.title,
          difficulty: c.difficulty,
          statement: c.summary,
          constraints: 'See AMXWAVE notes',
          example: 'Added via owner admin studio',
          hints: ['Identify which cue from this pattern applies first.'],
          approach: c.summary,
          cppSolution: c.cppSolution || '// Solution pending',
          timeComplexity: c.timeComplexity || 'O(n)',
          spaceComplexity: c.spaceComplexity || 'O(1)',
          similarQuestions: [],
          sourceNote: 'AMXWAVE Curated Addition',
        }));
      return extras.length > 0 ? { ...p, questions: [...extras, ...p.questions] } : p;
    });
  }, [customItems]);

  const totalQuestions = mergedPatterns.reduce((acc, p) => acc + p.questions.length, 0);

  const filteredPatterns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mergedPatterns.filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.questions.some((item) => item.title.toLowerCase().includes(q))
      );
    });
  }, [mergedPatterns, search]);

  const activePattern =
    mergedPatterns.find((p) => p.id === selectedPatternId) || filteredPatterns[0] || mergedPatterns[0];

  const visibleQuestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activePattern.questions.filter((item) => {
      const diffOk = difficultyFilter === 'All' || item.difficulty === difficultyFilter;
      const textOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.statement.toLowerCase().includes(q) ||
        activePattern.name.toLowerCase().includes(q);
      return diffOk && textOk;
    });
  }, [activePattern, difficultyFilter, search]);

  const handleSelectPattern = (id: string, name: string) => {
    setSelectedPatternId(id);
    trackEvent('dsa_topic', 'dsa', name);
  };

  const progressPct = totalQuestions > 0 ? Math.round((solvedIds.length / totalQuestions) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-amx-text">
            DSA Pattern-Based Learning Engine
          </h1>
          <p className="text-sm text-amx-muted mt-1">
            Learn the underlying cue so new interview questions immediately feel familiar. Curated &amp; growing bank ({totalQuestions} problems across {mergedPatterns.length} patterns).
          </p>
        </div>

        <div className="rounded-2xl border border-amx-border bg-amx-surface px-4 py-2.5 flex items-center gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-amx-muted">Local Progress</div>
            <div className="font-display text-sm font-bold text-amx-text">
              {solvedIds.length} / {totalQuestions} solved ({progressPct}%)
            </div>
          </div>
          <div className="h-2.5 w-24 rounded-full bg-amx-elevated overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amx-cyan to-amx-emerald transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-amx-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search topic, pattern, or question name..."
            className="w-full rounded-xl border border-amx-border bg-amx-surface pl-10 pr-4 py-2.5 text-sm text-amx-text placeholder:text-amx-muted/60 focus:border-amx-cyan"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setDifficultyFilter(level)}
              className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                difficultyFilter === level
                  ? 'border-amx-cyan bg-amx-cyan/15 text-amx-cyan'
                  : 'border-amx-border bg-amx-surface text-amx-muted hover:text-amx-text'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Pattern Sidebar */}
        <div className="lg:col-span-3 space-y-1.5 max-h-[680px] overflow-y-auto pr-1">
          {filteredPatterns.map((p) => {
            const active = p.id === activePattern.id;
            const solvedHere = p.questions.filter((q) => solvedIds.includes(q.id)).length;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPattern(p.id, p.name)}
                className={`w-full text-left rounded-xl border px-3.5 py-2.5 transition-all ${
                  active
                    ? 'border-amx-cyan bg-amx-cyan/10 text-amx-text'
                    : 'border-amx-border/70 bg-amx-surface text-amx-muted hover:border-amx-cyan/40 hover:text-amx-text'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-sm font-semibold ${active ? 'text-amx-cyan' : ''}`}>{p.name}</span>
                  <span className="text-[11px] font-mono opacity-80">
                    {solvedHere}/{p.questions.length}
                  </span>
                </div>
                <div className="text-[11px] text-amx-muted mt-0.5 truncate">{p.category}</div>
              </button>
            );
          })}
          {filteredPatterns.length === 0 && (
            <div className="rounded-xl border border-dashed border-amx-border p-4 text-xs text-amx-muted text-center">
              No patterns matched &ldquo;{search}&rdquo;.
            </div>
          )}
        </div>

        {/* Active Pattern Blueprint + Practice Bank */}
        <div className="lg:col-span-9 space-y-5">
          {/* Pattern Blueprint Card */}
          <div className="rounded-2xl border border-amx-border bg-amx-surface p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-widest text-amx-cyan">
                  {activePattern.category}
                </span>
                <h2 className="font-display text-2xl font-bold text-amx-text mt-0.5">
                  {activePattern.name}
                </h2>
                <p className="text-sm text-amx-muted mt-1">{activePattern.tagline}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg border border-amx-border bg-amx-elevated px-2.5 py-1 font-mono text-xs text-amx-cyan">
                  Time: {activePattern.timeComplexity}
                </span>
                <span className="rounded-lg border border-amx-border bg-amx-elevated px-2.5 py-1 font-mono text-xs text-amx-indigo">
                  Space: {activePattern.spaceComplexity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    openDrawer({
                      prompt: `Teach me how to recognize the "${activePattern.name}" DSA pattern instantly in interviews, with one dry-run example in C++.`,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amx-cyan/15 border border-amx-cyan/40 px-3 py-1 text-xs font-semibold text-amx-cyan hover:bg-amx-cyan/25"
                >
                  <Bot className="h-3.5 w-3.5" />
                  Ask AI Coach
                </button>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-amx-text/90">{activePattern.explanation}</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-amx-border bg-amx-bg/50 p-4">
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-amx-cyan mb-2">
                  How to Identify
                </h3>
                <ul className="space-y-1.5 text-xs text-amx-muted leading-relaxed list-disc pl-4">
                  {activePattern.howToIdentify.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              </div>
              <div className="rounded-xl border border-amx-border bg-amx-bg/50 p-4">
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-amx-emerald mb-2">
                  When to Use
                </h3>
                <ul className="space-y-1.5 text-xs text-amx-muted leading-relaxed list-disc pl-4">
                  {activePattern.whenToUse.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              </div>
              <div className="rounded-xl border border-amx-border bg-amx-bg/50 p-4">
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-amx-indigo mb-2">
                  Step-by-Step Approach
                </h3>
                <ol className="space-y-1.5 text-xs text-amx-muted leading-relaxed list-decimal pl-4">
                  {activePattern.stepByStep.map((item, i) => <li key={i}>{item}</li>)}
                </ol>
              </div>
            </div>

            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-amx-muted mb-2">
                Standard Algorithm Template (C++)
              </h3>
              <CodeBlock code={activePattern.standardAlgorithm} language="cpp" />
            </div>
          </div>

          {/* Practice Questions */}
          <div className="space-y-3">
            <h3 className="font-display text-lg font-bold text-amx-text">
              Practice Problems ({visibleQuestions.length})
            </h3>

            {visibleQuestions.map((q) => {
              const solved = solvedIds.includes(q.id);
              const bookmarked = bookmarkedIds.includes(q.id);
              const hintCount = revealedHints[q.id] || 0;
              const solOpen = Boolean(revealedSolutions[q.id]);

              return (
                <article
                  key={q.id}
                  className="rounded-2xl border border-amx-border bg-amx-surface p-5 space-y-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSolvedIds(toggleSolvedDsaId(q.id))}
                        className="mt-0.5 text-amx-muted hover:text-amx-emerald transition-colors"
                        aria-label={solved ? 'Mark unsolved' : 'Mark solved'}
                      >
                        {solved ? (
                          <CheckCircle2 className="h-5 w-5 text-amx-emerald" />
                        ) : (
                          <Circle className="h-5 w-5" />
                        )}
                      </button>
                      <div>
                        <h4 className="font-display text-base font-bold text-amx-text">{q.title}</h4>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${DIFFICULTY_STYLES[q.difficulty]}`}>
                            {q.difficulty}
                          </span>
                          <span className="font-mono text-[11px] text-amx-muted">
                            {q.timeComplexity} · {q.spaceComplexity}
                          </span>
                          <span className="text-[11px] text-amx-muted">· {q.sourceNote}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setBookmarkedIds(toggleBookmarkedDsaId(q.id))}
                      className={`rounded-lg p-1.5 border transition-colors ${
                        bookmarked
                          ? 'border-amx-amber/40 bg-amx-amber/10 text-amx-amber'
                          : 'border-amx-border text-amx-muted hover:text-amx-text'
                      }`}
                      aria-label="Bookmark question"
                    >
                      <Bookmark className="h-4 w-4" fill={bookmarked ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <p className="text-sm text-amx-text/90 leading-relaxed">{q.statement}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-amx-bg/60 border border-amx-border/70 px-3 py-2 font-mono text-amx-muted">
                      <span className="text-amx-text font-semibold">Example: </span>
                      {q.example}
                    </div>
                    <div className="rounded-lg bg-amx-bg/60 border border-amx-border/70 px-3 py-2 font-mono text-amx-muted">
                      <span className="text-amx-text font-semibold">Constraints: </span>
                      {q.constraints}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {hintCount < q.hints.length && (
                      <button
                        type="button"
                        onClick={() => setRevealedHints((prev) => ({ ...prev, [q.id]: hintCount + 1 }))}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amx-amber/40 bg-amx-amber/10 px-3 py-1.5 text-xs font-medium text-amx-amber hover:bg-amx-amber/20"
                      >
                        <Lightbulb className="h-3.5 w-3.5" />
                        Reveal Hint {hintCount + 1}/{q.hints.length}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setRevealedSolutions((prev) => ({ ...prev, [q.id]: !solOpen }))}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amx-cyan/40 bg-amx-cyan/10 px-3 py-1.5 text-xs font-semibold text-amx-cyan hover:bg-amx-cyan/20"
                    >
                      {solOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      {solOpen ? 'Hide C++ Solution' : 'Reveal Approach & C++ Solution'}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        openDrawer({
                          prompt: `Help me understand "${q.title}" (${activePattern.name} pattern). Problem: ${q.statement}. Walk me through the intuition before showing code.`,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amx-border bg-amx-elevated/60 px-3 py-1.5 text-xs font-medium text-amx-text hover:border-amx-cyan/40"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amx-cyan" />
                      Explain with AI
                    </button>
                  </div>

                  {/* Progressive Hints */}
                  {hintCount > 0 && (
                    <div className="space-y-1.5">
                      {q.hints.slice(0, hintCount).map((h, i) => (
                        <div
                          key={i}
                          className="rounded-lg border border-amx-amber/30 bg-amx-amber/5 px-3 py-2 text-xs text-amx-text/90"
                        >
                          <strong className="text-amx-amber">Hint {i + 1}: </strong>
                          {h}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Progressively Revealed Solution */}
                  {solOpen && (
                    <div className="space-y-3 pt-1">
                      <div className="rounded-xl border border-amx-border bg-amx-bg/60 p-3.5 text-xs text-amx-text/90 leading-relaxed">
                        <strong className="text-amx-cyan">Approach: </strong>
                        {q.approach}
                      </div>
                      <CodeBlock code={q.cppSolution} language="cpp" />
                    </div>
                  )}

                  {q.similarQuestions.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[11px] text-amx-muted">Same pattern:</span>
                      {q.similarQuestions.map((sim) => (
                        <span
                          key={sim}
                          className="rounded-md bg-amx-elevated px-2 py-0.5 text-[11px] text-amx-muted border border-amx-border/60"
                        >
                          {sim}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
