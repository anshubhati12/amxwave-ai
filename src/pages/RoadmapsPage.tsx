import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Loader2,
  Rocket,
  Sparkles,
  Target,
  Wrench,
} from 'lucide-react';
import { CAREER_ROADMAPS } from '../data/roadmaps';
import { getRoadmapCompletedStages, toggleRoadmapStage } from '../services/storage';
import { generateAiResponse } from '../services/ai/aiService';
import { MarkdownRenderer } from '../components/ui/MarkdownRenderer';

const ACCENT_RING: Record<string, string> = {
  cyan: 'border-amx-cyan/50 bg-amx-cyan/10 text-amx-cyan',
  indigo: 'border-amx-indigo/50 bg-amx-indigo/10 text-amx-indigo',
  emerald: 'border-amx-emerald/50 bg-amx-emerald/10 text-amx-emerald',
  amber: 'border-amx-amber/50 bg-amx-amber/10 text-amx-amber',
  rose: 'border-amx-rose/50 bg-amx-rose/10 text-amx-rose',
};

export const RoadmapsPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState(CAREER_ROADMAPS[0].id);
  const [completedMap, setCompletedMap] = useState<Record<string, string[]>>(() =>
    getRoadmapCompletedStages(),
  );
  const [customGoal, setCustomGoal] = useState('');
  const [hoursPerWeek, setHoursPerWeek] = useState('12');
  const [aiPlan, setAiPlan] = useState('');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const roadmap = CAREER_ROADMAPS.find((r) => r.id === selectedId) || CAREER_ROADMAPS[0];
  const doneIds = completedMap[roadmap.id] || [];
  const pct = roadmap.stages.length > 0 ? Math.round((doneIds.length / roadmap.stages.length) * 100) : 0;

  const handleGenerateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAiPlan('');
    setGenerating(true);

    const prompt = `Build a realistic, week-by-week personalized engineering roadmap for:
Target Career Track: ${roadmap.title}
Student Current Goal / Background: ${customGoal.trim() || 'B.Tech CSE student starting from basics'}
Weekly Study Commitment: ${hoursPerWeek} hours/week

Include:
1. Realistic phase timeline (do NOT guarantee jobs or placements).
2. Key skills, tools, and 2 portfolio projects.
3. Free recommended resources & practice assignments.
4. Internship & placement readiness milestones.`;

    let out = '';
    try {
      const res = await generateAiResponse({
        task: 'roadmap',
        prompt,
        systemInstruction:
          'You are AMXWAVE AI Career Architect. Create structured, realistic, encouraging engineering learning roadmaps without promising guaranteed placements.',
        maxOutputTokens: 1800,
        stream: true,
        onDelta: (chunk) => {
          out += chunk;
          setAiPlan(out);
        },
      });
      setAiPlan(res.text || out);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate custom roadmap.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-amx-text">
          Cinematic Career Roadmaps
        </h1>
        <p className="text-sm text-amx-muted mt-1">
          Interactive milestone journeys across {CAREER_ROADMAPS.length} engineering tracks with realistic timelines — no false placement guarantees.
        </p>
      </div>

      {/* Career Selector Chips */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {CAREER_ROADMAPS.map((r) => {
          const active = r.id === roadmap.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => setSelectedId(r.id)}
              className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                active
                  ? ACCENT_RING[r.accent]
                  : 'border-amx-border bg-amx-surface text-amx-muted hover:text-amx-text hover:border-amx-cyan/40'
              }`}
            >
              {r.title}
            </button>
          );
        })}
      </div>

      {/* Cinematic Journey Header */}
      <section className="relative overflow-hidden rounded-3xl border border-amx-border bg-amx-surface p-6 sm:p-8">
        <div className="absolute inset-0 amx-hero-grid opacity-45 pointer-events-none" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-amx-border bg-amx-bg/70 px-3 py-1 text-xs text-amx-cyan font-medium">
              <Clock className="h-3.5 w-3.5" />
              {roadmap.realisticTimeline}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-amx-text">
              {roadmap.title}
            </h2>
            <p className="text-sm text-amx-muted leading-relaxed">{roadmap.tagline}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {roadmap.targetRoles.map((role) => (
                <span key={role} className="rounded-lg bg-amx-elevated px-2.5 py-1 text-[11px] font-medium text-amx-text border border-amx-border">
                  {role}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-amx-border bg-amx-bg/70 p-4 min-w-[200px] text-center">
            <div className="font-display text-3xl font-bold amx-gradient-text">{pct}%</div>
            <div className="text-xs text-amx-muted mt-0.5">
              {doneIds.length} of {roadmap.stages.length} stages completed
            </div>
            <div className="h-2 rounded-full bg-amx-elevated mt-3 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amx-cyan via-amx-indigo to-amx-emerald transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Visual Animated Milestone Timeline */}
      <div className="relative space-y-5 pl-6 sm:pl-10">
        <div className="absolute left-2.5 sm:left-4 top-3 bottom-3 w-0.5 bg-gradient-to-b from-amx-cyan via-amx-indigo to-amx-emerald opacity-45" />

        {roadmap.stages.map((stage, idx) => {
          const completed = doneIds.includes(stage.id);
          return (
            <div key={stage.id} className="relative">
              <button
                type="button"
                onClick={() => setCompletedMap(toggleRoadmapStage(roadmap.id, stage.id))}
                className={`absolute -left-6 sm:-left-10 top-4 flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full border-2 transition-all ${
                  completed
                    ? 'border-amx-emerald bg-amx-emerald text-slate-950 shadow-[0_0_16px_rgba(16,185,129,0.5)]'
                    : 'border-amx-cyan bg-amx-bg text-amx-cyan hover:scale-105'
                }`}
                aria-label={`Toggle milestone ${stage.title}`}
              >
                {completed ? <CheckCircle2 className="h-4 w-4" /> : <span className="text-[11px] font-bold">{idx + 1}</span>}
              </button>

              <article
                className={`rounded-2xl border p-5 sm:p-6 transition-all ${
                  completed
                    ? 'border-amx-emerald/40 bg-amx-emerald/5'
                    : 'border-amx-border bg-amx-surface hover:border-amx-cyan/40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-amx-elevated px-2 py-0.5 text-[11px] font-mono text-amx-cyan border border-amx-border">
                      {stage.duration}
                    </span>
                    <h3 className="font-display text-lg font-bold text-amx-text">{stage.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCompletedMap(toggleRoadmapStage(roadmap.id, stage.id))}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium border transition-colors ${
                      completed
                        ? 'border-amx-emerald/40 text-amx-emerald bg-amx-emerald/10'
                        : 'border-amx-border text-amx-muted hover:text-amx-text'
                    }`}
                  >
                    {completed ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                    {completed ? 'Completed' : 'Mark Complete'}
                  </button>
                </div>

                <p className="text-sm text-amx-muted leading-relaxed mb-4">{stage.summary}</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <div className="font-semibold text-amx-text flex items-center gap-1.5">
                      <Target className="h-3.5 w-3.5 text-amx-cyan" /> Skills &amp; Languages
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[...stage.skills, ...stage.languages].map((s) => (
                        <span key={s} className="rounded-md bg-amx-bg border border-amx-border px-2 py-0.5 text-amx-text/90">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-semibold text-amx-text flex items-center gap-1.5">
                      <Wrench className="h-3.5 w-3.5 text-amx-indigo" /> Tools &amp; Projects
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-amx-muted">
                      {stage.projects.map((p) => <li key={p} className="text-amx-text/90">{p}</li>)}
                      <li>Tools: {stage.tools.join(', ')}</li>
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-semibold text-amx-text flex items-center gap-1.5">
                      <Rocket className="h-3.5 w-3.5 text-amx-emerald" /> Free Resources &amp; Tasks
                    </div>
                    <ul className="space-y-1 text-amx-muted">
                      {stage.resources.map((res) => (
                        <li key={res.url}>
                          <a
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-amx-cyan hover:underline"
                          >
                            {res.title} ({res.type}) <ExternalLink className="h-3 w-3" />
                          </a>
                        </li>
                      ))}
                      {stage.assignments.map((a) => <li key={a}>• {a}</li>)}
                    </ul>
                  </div>
                </div>
              </article>
            </div>
          );
        })}
      </div>

      {/* Internship & Placement Prep Split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-amx-border bg-amx-surface p-5">
          <h3 className="font-display text-sm font-bold text-amx-cyan mb-2.5">Internship Preparation</h3>
          <ul className="space-y-1.5 text-xs text-amx-muted list-disc pl-4 leading-relaxed">
            {roadmap.internshipPrep.map((it) => <li key={it}>{it}</li>)}
          </ul>
        </div>
        <div className="rounded-2xl border border-amx-border bg-amx-surface p-5">
          <h3 className="font-display text-sm font-bold text-amx-emerald mb-2.5">Placement Preparation</h3>
          <ul className="space-y-1.5 text-xs text-amx-muted list-disc pl-4 leading-relaxed">
            {roadmap.placementPrep.map((it) => <li key={it}>{it}</li>)}
          </ul>
        </div>
      </div>

      {/* AI Personalized Roadmap Generator */}
      <section className="rounded-2xl border border-amx-border bg-amx-surface p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-amx-text inline-flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amx-cyan" />
            Customize This Roadmap With AI
          </h3>
          <p className="text-xs text-amx-muted mt-0.5">
            Share your current semester, skills, and weekly hours for a personalized realistic study plan.
          </p>
        </div>

        <form onSubmit={handleGenerateCustom} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            value={customGoal}
            onChange={(e) => setCustomGoal(e.target.value)}
            placeholder="e.g., 2nd year CSE, know C++ basics, want internship readiness"
            className="md:col-span-7 rounded-xl border border-amx-border bg-amx-bg px-3.5 py-2.5 text-sm text-amx-text focus:border-amx-cyan"
          />
          <input
            type="number"
            min={3}
            max={60}
            value={hoursPerWeek}
            onChange={(e) => setHoursPerWeek(e.target.value)}
            className="md:col-span-2 rounded-xl border border-amx-border bg-amx-bg px-3 py-2.5 text-sm text-amx-text focus:border-amx-cyan"
            aria-label="Study hours per week"
          />
          <button
            type="submit"
            disabled={generating}
            className="md:col-span-3 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amx-cyan to-amx-indigo px-4 py-2.5 text-sm font-semibold text-slate-950 hover:opacity-90 disabled:opacity-50"
          >
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {generating ? 'Generating...' : 'Generate Plan'}
          </button>
        </form>

        {error && <p className="text-xs text-amx-rose">{error}</p>}
        {aiPlan && (
          <div className="rounded-xl border border-amx-border bg-amx-bg/60 p-5">
            <MarkdownRenderer content={aiPlan} />
          </div>
        )}
      </section>
    </div>
  );
};
