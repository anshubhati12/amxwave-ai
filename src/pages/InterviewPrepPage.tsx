import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Loader2,
  Mic,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { INTERVIEW_QUESTIONS } from '../data/interviewTopics';
import { extractJsonFromAiText, generateAiResponse } from '../services/ai/aiService';
import { trackEvent } from '../services/analytics';
import { MarkdownRenderer } from '../components/ui/MarkdownRenderer';

const CATEGORIES = ['All', 'DSA', 'DBMS', 'OS', 'CN', 'OOP', 'Languages', 'HR', 'Company'] as const;
const MOCK_TRACKS = ['Technical SDE', 'DSA Problem Solving', 'DBMS + OS + CN', 'OOP & Programming', 'HR Behavioral'];

interface MockTurn {
  question: string;
  answer: string;
  score: number;
  feedback: string;
  weakConcepts: string[];
  followUp?: string;
}

interface NextMockResponse {
  score?: number;
  feedback?: string;
  weakConcepts?: string[];
  nextQuestion?: string;
  followUp?: string;
}

export const InterviewPrepPage: React.FC = () => {
  const [tab, setTab] = useState<'bank' | 'mock'>('bank');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // AI Mock Interview state
  const [track, setTrack] = useState(MOCK_TRACKS[0]);
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [totalRounds, setTotalRounds] = useState(4);
  const [active, setActive] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [answerDraft, setAnswerDraft] = useState('');
  const [turns, setTurns] = useState<MockTurn[]>([]);
  const [finalReport, setFinalReport] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredQuestions = useMemo(
    () => INTERVIEW_QUESTIONS.filter((q) => category === 'All' || q.category === category),
    [category],
  );

  const startInterview = async () => {
    setError(null);
    setTurns([]);
    setFinalReport('');
    setAnswerDraft('');
    setLoading(true);
    setActive(true);
    trackEvent('interview', 'interview', track);

    try {
      const res = await generateAiResponse({
        task: 'interview',
        prompt: `Start a realistic ${difficulty}-level "${track}" engineering mock interview. Ask ONLY Question 1 (clear, focused, concise, 1–3 sentences). Do not include the answer.`,
        systemInstruction:
          'You are a constructive senior engineering interviewer at AMXWAVE AI. Ask one sharp interview question at a time.',
        maxOutputTokens: 400,
      });
      setCurrentQuestion(res.text.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start interview.');
      setActive(false);
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerDraft.trim() || loading) return;
    setError(null);
    setLoading(true);

    const isLastRound = turns.length + 1 >= totalRounds;
    const submittedAnswer = answerDraft.trim();

    try {
      const evalPrompt = `Interview Track: ${track} (${difficulty})
Question asked: ${currentQuestion}
Student's answer: ${submittedAnswer}

Return ONLY valid JSON with this schema:
{
  "score": <integer 1-10>,
  "feedback": "<2-3 sentences of constructive, specific feedback>",
  "weakConcepts": ["<concept 1>", "<concept 2>"],
  "followUp": "<brief follow-up probe or empty string>",
  "nextQuestion": "${isLastRound ? '' : '<next distinct interview question, concise>'}"
}`;

      const res = await generateAiResponse({
        task: 'interview',
        prompt: evalPrompt,
        systemInstruction:
          'Evaluate engineering interview answers fairly and constructively. Return clean JSON only.',
        maxOutputTokens: 900,
      });

      const parsed = extractJsonFromAiText<NextMockResponse>(res.text);
      const turn: MockTurn = {
        question: currentQuestion,
        answer: submittedAnswer,
        score: Math.max(1, Math.min(10, Number(parsed?.score) || 6)),
        feedback: parsed?.feedback || res.text.trim().slice(0, 400),
        weakConcepts: Array.isArray(parsed?.weakConcepts) ? parsed.weakConcepts.slice(0, 4) : [],
        followUp: parsed?.followUp || undefined,
      };
      const updatedTurns = [...turns, turn];
      setTurns(updatedTurns);
      setAnswerDraft('');

      if (isLastRound) {
        const reportRes = await generateAiResponse({
          task: 'interview',
          prompt: `Generate a structured final interview performance report in Markdown based on these ${updatedTurns.length} Q&A rounds for track "${track}":\n\n${updatedTurns
            .map(
              (t, i) =>
                `Round ${i + 1}: ${t.question}\nScore: ${t.score}/10\nWeak Concepts: ${t.weakConcepts.join(', ') || 'None'}\nFeedback: ${t.feedback}`,
            )
            .join('\n\n')}\n\nInclude: Overall Readiness Summary, Strengths, Weak Concepts to Revise, and Concrete Next-Week Study Plan.`,
          maxOutputTokens: 1200,
        });
        setFinalReport(reportRes.text);
        setCurrentQuestion('');
      } else {
        setCurrentQuestion(
          parsed?.nextQuestion?.trim() ||
            parsed?.followUp?.trim() ||
            'Walk through a trade-off you would consider if this system had to scale 10×.',
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Evaluation failed.');
    } finally {
      setLoading(false);
    }
  };

  const resetMock = () => {
    setActive(false);
    setTurns([]);
    setCurrentQuestion('');
    setFinalReport('');
    setAnswerDraft('');
    setError(null);
  };

  const avgScore =
    turns.length > 0
      ? (turns.reduce((acc, t) => acc + t.score, 0) / turns.length).toFixed(1)
      : null;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-amx-text">
            AI Interview Preparation
          </h1>
          <p className="text-sm text-amx-muted mt-1">
            Master core CS &amp; HR questions, then simulate a 1-on-1 AI mock interview with scoring and final report.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-amx-border bg-amx-surface p-1">
          <button
            type="button"
            onClick={() => setTab('bank')}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'bank' ? 'bg-amx-cyan text-slate-950' : 'text-amx-muted hover:text-amx-text'
            }`}
          >
            Question Bank
          </button>
          <button
            type="button"
            onClick={() => setTab('mock')}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              tab === 'mock' ? 'bg-amx-cyan text-slate-950' : 'text-amx-muted hover:text-amx-text'
            }`}
          >
            <Mic className="h-3.5 w-3.5" />
            AI Mock Interview
          </button>
        </div>
      </div>

      {tab === 'bank' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                  category === cat
                    ? 'border-amx-cyan bg-amx-cyan/15 text-amx-cyan'
                    : 'border-amx-border bg-amx-surface text-amx-muted hover:text-amx-text'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredQuestions.map((item) => {
              const open = expandedId === item.id;
              return (
                <article key={item.id} className="rounded-2xl border border-amx-border bg-amx-surface overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedId(open ? null : item.id)}
                    className="w-full text-left p-5 flex items-start justify-between gap-4 hover:bg-amx-elevated/30 transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-amx-indigo/15 text-amx-indigo border border-amx-indigo/30 px-2 py-0.5 text-[10px] font-semibold">
                          {item.category}
                        </span>
                        <span className="rounded-md bg-amx-elevated text-amx-muted px-2 py-0.5 text-[10px] font-medium">
                          {item.difficulty}
                        </span>
                        {item.companyTag && (
                          <span className="rounded-md bg-amx-amber/10 text-amx-amber border border-amx-amber/30 px-2 py-0.5 text-[10px] font-medium">
                            {item.companyTag}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-base font-semibold text-amx-text">{item.question}</h3>
                    </div>
                    {open ? (
                      <ChevronUp className="h-5 w-5 text-amx-muted shrink-0 mt-1" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-amx-muted shrink-0 mt-1" />
                    )}
                  </button>

                  {open && (
                    <div className="px-5 pb-5 pt-1 border-t border-amx-border/60 space-y-3 text-xs leading-relaxed">
                      <div>
                        <div className="font-semibold text-amx-cyan mb-1">Key Talking Points</div>
                        <ul className="list-disc pl-4 space-y-0.5 text-amx-text/90">
                          {item.keyPoints.map((kp) => <li key={kp}>{kp}</li>)}
                        </ul>
                      </div>
                      <div className="rounded-xl bg-amx-bg/60 border border-amx-border p-3.5 text-amx-text/90">
                        <div className="font-semibold text-amx-emerald mb-1">Strong Sample Answer</div>
                        {item.sampleAnswer}
                      </div>
                      <div className="text-amx-muted">
                        <strong className="text-amx-amber">Likely Follow-Up: </strong>
                        {item.followUp}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Setup / Session Summary */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-amx-border bg-amx-surface p-5 space-y-4">
              <h2 className="font-display text-base font-bold text-amx-text">Configure Mock Session</h2>

              <div>
                <label htmlFor="mock-track" className="block text-xs text-amx-muted mb-1">Interview Track</label>
                <select
                  id="mock-track"
                  disabled={active}
                  value={track}
                  onChange={(e) => setTrack(e.target.value)}
                  className="w-full rounded-xl border border-amx-border bg-amx-bg px-3 py-2 text-sm text-amx-text disabled:opacity-60"
                >
                  {MOCK_TRACKS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="mock-diff" className="block text-xs text-amx-muted mb-1">Difficulty</label>
                  <select
                    id="mock-diff"
                    disabled={active}
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as 'Easy' | 'Medium' | 'Hard')}
                    className="w-full rounded-xl border border-amx-border bg-amx-bg px-3 py-2 text-sm text-amx-text disabled:opacity-60"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="mock-rounds" className="block text-xs text-amx-muted mb-1">Questions</label>
                  <select
                    id="mock-rounds"
                    disabled={active}
                    value={totalRounds}
                    onChange={(e) => setTotalRounds(Number(e.target.value))}
                    className="w-full rounded-xl border border-amx-border bg-amx-bg px-3 py-2 text-sm text-amx-text disabled:opacity-60"
                  >
                    <option value={3}>3 rounds</option>
                    <option value={4}>4 rounds</option>
                    <option value={5}>5 rounds</option>
                  </select>
                </div>
              </div>

              {!active ? (
                <button
                  type="button"
                  onClick={startInterview}
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amx-cyan to-amx-indigo px-4 py-2.5 text-sm font-semibold text-slate-950 hover:opacity-90 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mic className="h-4 w-4" />}
                  Start AI Mock Interview
                </button>
              ) : (
                <button
                  type="button"
                  onClick={resetMock}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-amx-border bg-amx-elevated px-4 py-2 text-xs font-semibold text-amx-text hover:border-amx-rose/40"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  End &amp; Reset Session
                </button>
              )}

              {avgScore && (
                <div className="rounded-xl border border-amx-cyan/30 bg-amx-cyan/10 p-3.5 text-center">
                  <div className="text-[11px] uppercase tracking-wider text-amx-muted">Average Score</div>
                  <div className="font-display text-2xl font-bold text-amx-cyan mt-0.5">{avgScore} / 10</div>
                  <div className="text-[11px] text-amx-muted">{turns.length} of {totalRounds} completed</div>
                </div>
              )}
            </div>
          </div>

          {/* Live Interview Room */}
          <div className="lg:col-span-8 space-y-4">
            {error && (
              <div className="rounded-xl border border-amx-rose/40 bg-amx-rose/10 p-3 text-xs text-amx-rose flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {!active && !finalReport && (
              <div className="rounded-2xl border border-dashed border-amx-border bg-amx-surface/60 p-10 text-center space-y-3">
                <Sparkles className="h-7 w-7 text-amx-cyan mx-auto" />
                <h3 className="font-display text-lg font-bold text-amx-text">Ready for your mock interview?</h3>
                <p className="text-xs text-amx-muted max-w-md mx-auto leading-relaxed">
                  AMXWAVE AI asks questions one by one, scores your response, identifies weak concepts, asks follow-ups, and compiles a complete performance report at the end.
                </p>
              </div>
            )}

            {turns.map((t, i) => (
              <div key={i} className="rounded-2xl border border-amx-border bg-amx-surface p-5 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-bold uppercase tracking-wider text-amx-cyan">
                    Round {i + 1} Evaluation
                  </span>
                  <span className="rounded-full bg-amx-emerald/15 border border-amx-emerald/30 px-2.5 py-0.5 text-xs font-bold text-amx-emerald">
                    {t.score} / 10
                  </span>
                </div>
                <p className="font-semibold text-amx-text">{t.question}</p>
                <p className="text-xs text-amx-muted bg-amx-bg/60 rounded-lg p-3 border border-amx-border/70">
                  <strong className="text-amx-text">Your answer: </strong>{t.answer}
                </p>
                <p className="text-xs text-amx-text/90 leading-relaxed">
                  <strong className="text-amx-indigo">Feedback: </strong>{t.feedback}
                </p>
                {t.weakConcepts.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[11px] text-amx-amber font-medium">Review:</span>
                    {t.weakConcepts.map((wc) => (
                      <span key={wc} className="rounded-md bg-amx-amber/10 border border-amx-amber/30 px-2 py-0.5 text-[11px] text-amx-amber">
                        {wc}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {currentQuestion && !finalReport && (
              <form onSubmit={submitAnswer} className="rounded-2xl border border-amx-cyan/40 bg-amx-surface p-5 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-amx-cyan">
                  <CheckCircle2 className="h-4 w-4" />
                  Question {turns.length + 1} of {totalRounds}
                </div>
                <p className="font-display text-base font-semibold text-amx-text leading-relaxed">
                  {currentQuestion}
                </p>
                <textarea
                  value={answerDraft}
                  onChange={(e) => setAnswerDraft(e.target.value)}
                  rows={5}
                  placeholder="Type your answer clearly, just as you would explain it to an interviewer..."
                  className="w-full rounded-xl border border-amx-border bg-amx-bg px-3.5 py-2.5 text-sm text-amx-text focus:border-amx-cyan"
                />
                <button
                  type="submit"
                  disabled={loading || !answerDraft.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-amx-cyan px-5 py-2.5 text-sm font-semibold text-slate-950 hover:opacity-90 disabled:opacity-45"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  {loading ? 'Evaluating Answer...' : 'Submit Answer'}
                </button>
              </form>
            )}

            {finalReport && (
              <div className="rounded-2xl border border-amx-emerald/40 bg-amx-surface p-6 space-y-3">
                <div className="flex items-center gap-2 text-amx-emerald font-display font-bold text-lg">
                  <ClipboardCheck className="h-5 w-5" />
                  Final Mock Interview Report
                </div>
                <MarkdownRenderer content={finalReport} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
