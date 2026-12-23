import React from 'react';
import {
  ArrowRight,
  Bot,
  Compass,
  FileText,
  Layers,
  MessageSquareCode,
  Mic,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';
import { useAIProvider } from '../context/AIProviderContext';
import { DSA_PATTERNS, TOTAL_DSA_QUESTIONS } from '../data/dsaPatterns';
import { CAREER_ROADMAPS } from '../data/roadmaps';
import {
  getFlashcardDecks,
  getNotesHistory,
  getRoadmapCompletedStages,
  getSolvedDsaIds,
} from '../services/storage';
import type { AppRoute } from '../types';

const MODULES: Array<{
  id: AppRoute;
  title: string;
  desc: string;
  tag: string;
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'notes',
    title: 'AI Notes Summarizer',
    desc: 'Upload PDF, DOCX, PPTX, TXT or paste chapters for unit-wise, formula, and exam-ready notes.',
    tag: '4 file formats',
    accent: 'from-cyan-500/20 to-sky-500/5 border-cyan-500/30 text-amx-cyan',
    icon: FileText,
  },
  {
    id: 'dsa',
    title: 'DSA Pattern Engine',
    desc: `Recognize underlying problem-solving blueprints across ${DSA_PATTERNS.length} core patterns with C++ solutions & hints.`,
    tag: `${TOTAL_DSA_QUESTIONS} curated problems`,
    accent: 'from-indigo-500/20 to-violet-500/5 border-indigo-500/30 text-amx-indigo',
    icon: MessageSquareCode,
  },
  {
    id: 'roadmaps',
    title: 'Cinematic Career Roadmaps',
    desc: `Explore ${CAREER_ROADMAPS.length} realistic engineering tracks with milestone progress, projects, and AI customization.`,
    tag: `${CAREER_ROADMAPS.length} career tracks`,
    accent: 'from-emerald-500/20 to-teal-500/5 border-emerald-500/30 text-amx-emerald',
    icon: Compass,
  },
  {
    id: 'interview',
    title: 'AI Interview Prep',
    desc: 'Practice Technical, HR, DBMS, OS, CN, OOP & take an interactive 1-on-1 AI mock interview.',
    tag: 'Mock + Report',
    accent: 'from-amber-500/20 to-orange-500/5 border-amber-500/30 text-amx-amber',
    icon: Mic,
  },
  {
    id: 'flashcards',
    title: 'AI Flashcards Studio',
    desc: 'Turn notes or syllabus topics into 3D flip cards with difficulty levels and revision mode.',
    tag: 'Active recall',
    accent: 'from-rose-500/20 to-pink-500/5 border-rose-500/30 text-amx-rose',
    icon: Layers,
  },
  {
    id: 'assistant',
    title: 'AI Doubt Solver',
    desc: 'Streaming coding coach supporting C++, Python, Java & JavaScript debugging and dry runs.',
    tag: 'Live streaming',
    accent: 'from-cyan-500/20 to-indigo-500/10 border-amx-cyan/30 text-amx-cyan',
    icon: Bot,
  },
];

export const HomePage: React.FC = () => {
  const { navigate } = useNavigation();
  const { providerLabel } = useAIProvider();

  const solvedCount = getSolvedDsaIds().length;
  const roadmapMap = getRoadmapCompletedStages();
  const completedStages = Object.values(roadmapMap).reduce((a, arr) => a + arr.length, 0);
  const deckCount = getFlashcardDecks().length;
  const notesCount = getNotesHistory().length;

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Cinematic Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-amx-border bg-amx-surface p-7 sm:p-10 lg:p-12">
        <div className="absolute inset-0 amx-hero-grid opacity-60 pointer-events-none" />
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-amx-cyan/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 left-12 h-72 w-72 rounded-full bg-amx-indigo/15 blur-3xl pointer-events-none" />

        {/* Subtle animated harmonic wave SVG */}
        <svg
          className="absolute bottom-0 left-0 right-0 w-full h-24 opacity-25 pointer-events-none animate-wave-slow"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,60 C200,120 400,0 600,60 C800,120 1000,0 1200,60 L1200,120 L0,120 Z"
            fill="url(#heroWaveFill)"
          />
          <defs>
            <linearGradient id="heroWaveFill" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#22D3EE" />
              <stop offset="50%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>
        </svg>

        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-amx-cyan/30 bg-amx-cyan/10 px-3.5 py-1 text-xs font-medium text-amx-cyan">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{providerLabel}</span>
            <span className="text-amx-muted">·</span>
            <span className="text-amx-text">No Registration Required</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-amx-text leading-[1.12]">
            One engineering OS to learn{' '}
            <span className="amx-gradient-text">faster, deeper, and smarter.</span>
          </h1>

          <p className="text-sm sm:text-base text-amx-muted leading-relaxed max-w-2xl">
            AMXWAVE AI brings together grounded notes summarization, 21 pattern-based DSA blueprints, cinematic career roadmaps, interactive AI mock interviews, active-recall flashcards, and a streaming coding doubt coach — built specifically for B.Tech CSE &amp; engineering students.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('dsa')}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amx-cyan to-amx-indigo px-5 py-2.5 text-sm font-semibold text-slate-950 hover:opacity-90 transition-opacity shadow-lg shadow-amx-cyan/15"
            >
              Start DSA Patterns
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('notes')}
              className="inline-flex items-center gap-2 rounded-xl border border-amx-border bg-amx-elevated/80 px-5 py-2.5 text-sm font-medium text-amx-text hover:border-amx-cyan/50 transition-colors"
            >
              Summarize Notes
            </button>
          </div>
        </div>
      </section>

      {/* Local Progress Snapshot */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4" aria-label="Your local learning progress">
        {[
          { label: 'DSA Problems Solved', value: `${solvedCount}/${TOTAL_DSA_QUESTIONS}`, sub: 'Saved locally', action: () => navigate('dsa') },
          { label: 'Roadmap Milestones', value: `${completedStages}`, sub: 'Completed stages', action: () => navigate('roadmaps') },
          { label: 'Flashcard Decks', value: `${deckCount}`, sub: 'Ready to revise', action: () => navigate('flashcards') },
          { label: 'Saved Summaries', value: `${notesCount}`, sub: 'Exam notes history', action: () => navigate('notes') },
        ].map((stat) => (
          <button
            key={stat.label}
            type="button"
            onClick={stat.action}
            className="text-left rounded-2xl border border-amx-border bg-amx-surface p-4 hover:border-amx-cyan/40 transition-colors group"
          >
            <div className="font-display text-2xl sm:text-3xl font-bold text-amx-text group-hover:text-amx-cyan transition-colors">
              {stat.value}
            </div>
            <div className="text-xs font-medium text-amx-text/90 mt-1">{stat.label}</div>
            <div className="text-[11px] text-amx-muted mt-0.5">{stat.sub}</div>
          </button>
        ))}
      </section>

      {/* Ecosystem Modules Grid */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-amx-text">
              Explore the Ecosystem
            </h2>
            <p className="text-xs sm:text-sm text-amx-muted mt-0.5">
              Every module shares one centralized, server-protected AMXWAVE AI engine with zero compulsory login.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => navigate(mod.id)}
                className="group flex flex-col justify-between text-left rounded-2xl border border-amx-border bg-amx-surface p-5 hover:border-amx-cyan/40 hover:-translate-y-0.5 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border bg-gradient-to-br ${mod.accent}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-amx-border bg-amx-elevated/70 px-2.5 py-0.5 text-[11px] font-medium text-amx-muted">
                      {mod.tag}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-amx-text group-hover:text-amx-cyan transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-amx-muted mt-1.5 leading-relaxed">
                    {mod.desc}
                  </p>
                </div>

                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-amx-cyan">
                  Open workspace
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Platform Access & Protection Strip */}
      <section className="rounded-2xl border border-amx-border bg-amx-surface p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex items-start gap-3.5">
          <div className="rounded-xl bg-amx-cyan/15 p-2.5 text-amx-cyan shrink-0">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-amx-text">Powered by AMXWAVE AI</h3>
            <p className="text-xs text-amx-muted mt-1 leading-relaxed">
              Every AI tool works instantly out of the box with zero setup or API keys required for students.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3.5">
          <div className="rounded-xl bg-amx-emerald/15 p-2.5 text-amx-emerald shrink-0">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-amx-text">Protected Shared Quota</h3>
            <p className="text-xs text-amx-muted mt-1 leading-relaxed">
              Credentials stay strictly server-side behind fair-use rate limits, input validation, and safe error handling.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
