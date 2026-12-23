import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  FileText,
  FileUp,
  Layers,
  Loader2,
  Printer,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { parseUploadedDocument, type ParsedDocument } from '../services/fileParser';
import { generateAiResponse } from '../services/ai/aiService';
import { useAIProvider } from '../context/AIProviderContext';
import { useNavigation } from '../context/NavigationContext';
import { getNotesHistory, saveNotesHistory, type SavedNoteSummary } from '../services/storage';
import { trackEvent } from '../services/analytics';
import { MarkdownRenderer } from '../components/ui/MarkdownRenderer';

const SUBJECTS = [
  'Data Structures & Algorithms',
  'DBMS',
  'Operating Systems',
  'Computer Networks',
  'Object-Oriented Programming (OOP)',
  'Software Engineering',
  'Artificial Intelligence',
  'Machine Learning',
  'Engineering Mathematics',
  'Discrete Mathematics',
  'Computer Organization & Architecture',
  'Other CSE Subject',
];

const MODES = [
  { id: 'short', label: 'Short Summary', hint: 'Crisp high-yield bullets' },
  { id: 'medium', label: 'Medium Summary', hint: 'Balanced conceptual overview' },
  { id: 'detailed', label: 'Detailed Notes', hint: 'Thorough structured notes' },
  { id: 'unit', label: 'Unit-Wise Notes', hint: 'Organized by units/sections' },
  { id: 'topic', label: 'Topic-Wise Explanations', hint: 'Deep breakdown per topic' },
  { id: 'definitions', label: 'Important Definitions', hint: 'Exact technical terms' },
  { id: 'formulas', label: 'Formulas & Theorems', hint: 'Equations & complexity bounds' },
  { id: 'concepts', label: 'Key Concepts', hint: 'Core takeaways & intuition' },
  { id: 'exam', label: 'Exam-Oriented Notes', hint: 'Scoring points & pitfalls' },
  { id: 'revision', label: 'Last-Minute Revision', hint: 'Rapid pre-exam sheet' },
  { id: 'qa', label: 'Important Q&A', hint: 'Likely viva & exam questions' },
  { id: 'simple', label: 'Simple Explanations', hint: 'Analogies for tough ideas' },
];

const NOTES_SYSTEM_INSTRUCTION = `You are AMXWAVE AI Notes Summarizer for B.Tech engineering students.
CRITICAL GROUNDING RULES:
1. Preserve exact technical meaning, terminology, symbols, and formulas from the provided source text.
2. Do NOT fabricate facts, citations, or claims that are absent from the source.
3. Whenever you add helpful context, analogy, or elaboration beyond the uploaded source, explicitly label it with: "[AI-Added Explanation]".
4. Format cleanly with clear Markdown headings, concise bullets, and bold key terms.`;

export const NotesSummarizerPage: React.FC = () => {
  const { providerLabel } = useAIProvider();
  const { sendToFlashcards, openDrawer } = useNavigation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [mode, setMode] = useState('medium');
  const [inputText, setInputText] = useState('');
  const [docMeta, setDocMeta] = useState<ParsedDocument | null>(null);
  const [parsing, setParsing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<SavedNoteSummary[]>(() => getNotesHistory());

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setParsing(true);
    try {
      const parsed = await parseUploadedDocument(file);
      setDocMeta(parsed);
      setInputText(parsed.text);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read that file.');
    } finally {
      setParsing(false);
      e.target.value = '';
    }
  };

  const handleGenerate = async () => {
    const trimmed = inputText.trim();
    if (!trimmed) {
      setError('Upload a PDF, DOCX, PPTX, TXT file or paste study notes first.');
      return;
    }
    setError(null);
    setOutput('');
    setGenerating(true);

    const modeObj = MODES.find((m) => m.id === mode) || MODES[1];
    const prompt = `Subject: ${subject}
Requested Format: ${modeObj.label} (${modeObj.hint})
Source Label: ${docMeta?.fileName || 'Direct text input'}

Source Material:
"""
${trimmed.slice(0, 20000)}
"""

Generate structured, accurate ${modeObj.label.toLowerCase()} for this engineering material. Keep everything grounded in the source and clearly mark any extra clarification as "[AI-Added Explanation]".`;

    let streamed = '';
    try {
      const res = await generateAiResponse({
        task: 'notes',
        prompt,
        systemInstruction: NOTES_SYSTEM_INSTRUCTION,
        maxOutputTokens: 2048,
        stream: true,
        onDelta: (chunk) => {
          streamed += chunk;
          setOutput(streamed);
        },
      });
      const finalText = res.text || streamed;
      setOutput(finalText);
      trackEvent('notes_summary', 'notes', subject);

      const entry: SavedNoteSummary = {
        id: `n_${Date.now()}`,
        subject,
        mode: modeObj.label,
        sourceLabel: docMeta?.fileName || 'Direct text',
        output: finalText,
        createdAt: new Date().toISOString(),
      };
      const updated = [entry, ...history].slice(0, 15);
      setHistory(updated);
      saveNotesHistory(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Summarization failed.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleExport = (ext: 'md' | 'txt') => {
    if (!output) return;
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `amxwave-${subject.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${mode}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-amx-text">
            AI Notes Summarizer
          </h1>
          <p className="text-sm text-amx-muted mt-1">
            Upload PDF, DOCX, PPTX, or TXT locally in your browser. Grounded exam notes without invented facts.
          </p>
        </div>
        <span className="rounded-full border border-amx-cyan/30 bg-amx-cyan/10 px-3 py-1 text-xs font-medium text-amx-cyan">
          {providerLabel}
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: Input Controls */}
        <div className="xl:col-span-5 space-y-4">
          <div className="rounded-2xl border border-amx-border bg-amx-surface p-5 space-y-4">
            {/* Upload Zone */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.pptx,.txt,.md"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={parsing}
              className="w-full rounded-xl border-2 border-dashed border-amx-border hover:border-amx-cyan/60 bg-amx-bg/50 p-5 text-center transition-colors group"
            >
              {parsing ? (
                <Loader2 className="h-7 w-7 text-amx-cyan mx-auto animate-spin" />
              ) : (
                <FileUp className="h-7 w-7 text-amx-cyan mx-auto group-hover:-translate-y-0.5 transition-transform" />
              )}
              <div className="mt-2 text-sm font-semibold text-amx-text">
                {parsing ? 'Extracting text locally...' : 'Upload PDF, DOCX, PPTX, or TXT'}
              </div>
              <div className="text-xs text-amx-muted mt-0.5">
                Processed client-side (max 15 MB) — files stay on your device
              </div>
            </button>

            {docMeta && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-amx-emerald/30 bg-amx-emerald/10 px-3.5 py-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="h-4 w-4 text-amx-emerald shrink-0" />
                  <span className="truncate font-medium text-amx-text">{docMeta.fileName}</span>
                  <span className="text-amx-muted shrink-0">
                    ({docMeta.charCount.toLocaleString()} chars
                    {docMeta.pagesOrSlides ? ` · ${docMeta.pagesOrSlides} ${docMeta.fileType === 'pptx' ? 'slides' : 'pages'}` : ''})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDocMeta(null);
                    setInputText('');
                  }}
                  className="text-amx-muted hover:text-amx-rose"
                  aria-label="Clear file"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Subject Picker */}
            <div>
              <label htmlFor="notes-subject" className="block text-xs font-medium text-amx-muted mb-1.5">
                Engineering Subject
              </label>
              <select
                id="notes-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-amx-border bg-amx-bg px-3 py-2.5 text-sm text-amx-text focus:border-amx-cyan"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Summary Mode Grid */}
            <div>
              <span className="block text-xs font-medium text-amx-muted mb-1.5">Output Format</span>
              <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-1">
                {MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                      mode === m.id
                        ? 'border-amx-cyan bg-amx-cyan/15 text-amx-cyan'
                        : 'border-amx-border bg-amx-bg/40 text-amx-muted hover:text-amx-text hover:border-amx-cyan/40'
                    }`}
                  >
                    <div className="text-xs font-semibold leading-tight">{m.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Direct Text Input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="notes-text" className="text-xs font-medium text-amx-muted">
                  Direct Notes / Extracted Text
                </label>
                <span className="text-[11px] text-amx-muted">
                  {inputText.length.toLocaleString()} chars
                </span>
              </div>
              <textarea
                id="notes-text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                rows={7}
                placeholder="Paste lecture notes, syllabus units, textbook excerpts, or upload a file above..."
                className="w-full rounded-xl border border-amx-border bg-amx-bg px-3.5 py-2.5 text-sm text-amx-text placeholder:text-amx-muted/50 focus:border-amx-cyan"
              />
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating || !inputText.trim()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amx-cyan to-amx-indigo px-4 py-3 text-sm font-semibold text-slate-950 hover:opacity-90 disabled:opacity-45 transition-opacity"
            >
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {generating ? 'Synthesizing Notes...' : 'Generate Structured Notes'}
            </button>

            {error && (
              <div className="rounded-xl border border-amx-rose/40 bg-amx-rose/10 p-3 text-xs text-amx-rose flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Saved History */}
          {history.length > 0 && (
            <div className="rounded-2xl border border-amx-border bg-amx-surface p-4 space-y-2 no-print">
              <h2 className="font-display text-xs font-semibold uppercase tracking-wider text-amx-muted">
                Recent Summaries (Local)
              </h2>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSubject(item.subject);
                      setOutput(item.output);
                    }}
                    className="w-full text-left rounded-lg border border-amx-border/70 bg-amx-bg/40 px-3 py-2 hover:border-amx-cyan/40 transition-colors"
                  >
                    <div className="text-xs font-semibold text-amx-text truncate">{item.subject} · {item.mode}</div>
                    <div className="text-[11px] text-amx-muted truncate">{item.sourceLabel}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Structured Output */}
        <div className="xl:col-span-7">
          <div className="rounded-2xl border border-amx-border bg-amx-surface flex flex-col min-h-[540px] h-full">
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-amx-border no-print">
              <div className="font-display text-sm font-bold text-amx-text">
                Generated Notes Output
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={!output}
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 rounded-lg border border-amx-border bg-amx-elevated/60 px-2.5 py-1.5 text-xs font-medium text-amx-text hover:border-amx-cyan/40 disabled:opacity-40"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-amx-emerald" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  disabled={!output}
                  onClick={() => handleExport('md')}
                  className="inline-flex items-center gap-1 rounded-lg border border-amx-border bg-amx-elevated/60 px-2.5 py-1.5 text-xs font-medium text-amx-text hover:border-amx-cyan/40 disabled:opacity-40"
                >
                  <Download className="h-3.5 w-3.5" />
                  .MD
                </button>
                <button
                  type="button"
                  disabled={!output}
                  onClick={() => handleExport('txt')}
                  className="inline-flex items-center gap-1 rounded-lg border border-amx-border bg-amx-elevated/60 px-2.5 py-1.5 text-xs font-medium text-amx-text hover:border-amx-cyan/40 disabled:opacity-40"
                >
                  <Download className="h-3.5 w-3.5" />
                  .TXT
                </button>
                <button
                  type="button"
                  disabled={!output}
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 rounded-lg border border-amx-border bg-amx-elevated/60 px-2.5 py-1.5 text-xs font-medium text-amx-text hover:border-amx-cyan/40 disabled:opacity-40"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </button>
                <button
                  type="button"
                  disabled={!output}
                  onClick={() => sendToFlashcards(subject, output)}
                  className="inline-flex items-center gap-1 rounded-lg bg-amx-indigo/20 border border-amx-indigo/40 px-2.5 py-1.5 text-xs font-medium text-amx-indigo hover:bg-amx-indigo/30 disabled:opacity-40"
                >
                  <Layers className="h-3.5 w-3.5" />
                  Flashcards
                </button>
              </div>
            </div>

            <div className="flex-1 p-5 overflow-y-auto">
              {output ? (
                <div className="space-y-4">
                  <MarkdownRenderer content={output} />
                  <div className="pt-3 border-t border-amx-border/60 flex flex-wrap items-center justify-between gap-2 text-xs text-amx-muted no-print">
                    <span>Extra context beyond your source is explicitly tagged [AI-Added Explanation].</span>
                    <button
                      type="button"
                      onClick={() =>
                        openDrawer({
                          prompt: `From my ${subject} summary, explain the trickiest concept in simple words with an example:\n\n${output.slice(0, 1200)}`,
                        })
                      }
                      className="text-amx-cyan hover:underline font-medium"
                    >
                      Ask AI a follow-up doubt →
                    </button>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-3">
                  <div className="h-12 w-12 rounded-2xl bg-amx-elevated border border-amx-border flex items-center justify-center text-amx-cyan">
                    <FileText className="h-6 w-6" />
                  </div>
                  <p className="font-display text-base font-semibold text-amx-text">
                    Ready to structure your engineering notes
                  </p>
                  <p className="text-xs text-amx-muted max-w-sm leading-relaxed">
                    Choose a subject and summary format, then upload lecture slides, PDFs, DOCX files, or paste raw notes.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
