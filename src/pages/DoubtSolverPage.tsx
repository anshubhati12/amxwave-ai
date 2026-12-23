import React, { useEffect, useRef, useState } from 'react';
import { Bot, Bug, Code2, Send, Sparkles, Square, Trash2, Zap } from 'lucide-react';
import type { ChatMessage } from '../types';
import { generateAiResponse } from '../services/ai/aiService';
import { getChatHistory, saveChatHistory } from '../services/storage';
import { useAIProvider } from '../context/AIProviderContext';
import { MarkdownRenderer } from '../components/ui/MarkdownRenderer';

const STARTER_PROMPTS = [
  { icon: Code2, label: 'Explain Sliding Window', prompt: 'Explain the Sliding Window pattern step-by-step with a dry run and C++ template.' },
  { icon: Bug, label: 'Debug Segfault / Runtime Error', prompt: 'I am getting a segmentation fault / index out of bounds error in my code. Teach me how to systematically debug it.' },
  { icon: Zap, label: 'OS Deadlock vs Starvation', prompt: 'Explain Deadlock vs Starvation with simple analogies and exam-ready differences.' },
];

export const DoubtSolverPage: React.FC = () => {
  const { providerLabel } = useAIProvider();
  const [messages, setMessages] = useState<ChatMessage[]>(() => getChatHistory());
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState<'C++' | 'Python' | 'Java' | 'JavaScript'>('C++');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveChatHistory(messages);
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `chat_${Date.now()}_u`,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
      language,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!textOverride) setInput('');
    setLoading(true);

    const botId = `chat_${Date.now()}_a`;
    setMessages((prev) => [
      ...prev,
      { id: botId, role: 'assistant', content: '', timestamp: new Date().toISOString(), providerLabel },
    ]);

    const contextTranscript = nextHistory
      .slice(-8)
      .map((m) => `${m.role === 'user' ? 'Student' : 'AMXWAVE AI'}: ${m.content}`)
      .join('\n\n');

    const ctrl = new AbortController();
    abortRef.current = ctrl;

    try {
      const resp = await generateAiResponse({
        task: 'assistant',
        prompt: `Preferred language for code examples: ${language}\n\nConversation:\n${contextTranscript}`,
        systemInstruction:
          'You are AMXWAVE AI, an expert engineering tutor and coding mentor. Provide crystal-clear step-by-step explanations, root-cause debugging, dry runs, and time/space complexity analysis in the student’s chosen language.',
        stream: true,
        signal: ctrl.signal,
        onDelta: (chunk) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === botId ? { ...m, content: m.content + chunk } : m)),
          );
        },
      });
      setMessages((prev) =>
        prev.map((m) =>
          m.id === botId ? { ...m, content: resp.text || m.content, providerLabel: resp.label } : m,
        ),
      );
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError(err instanceof Error ? err.message : 'Unable to reach AI right now.');
        setMessages((prev) => prev.filter((m) => !(m.id === botId && !m.content)));
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-11rem)] min-h-[560px] space-y-4 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-amx-text">
            AI Doubt Solver &amp; Code Coach
          </h1>
          <p className="text-xs sm:text-sm text-amx-muted mt-0.5">
            Ask engineering doubts, paste broken code, request step-by-step dry runs — context preserved locally.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-amx-border bg-amx-surface p-1">
            {(['C++', 'Python', 'Java', 'JavaScript'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  language === lang ? 'bg-amx-cyan text-slate-950 font-semibold' : 'text-amx-muted hover:text-amx-text'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-xl border border-amx-cyan/30 bg-amx-cyan/10 px-3 py-1.5 text-xs font-medium text-amx-cyan">
            <Sparkles className="h-3.5 w-3.5" />
            {providerLabel}
          </span>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              className="rounded-xl border border-amx-border bg-amx-surface p-2 text-amx-muted hover:text-amx-rose"
              aria-label="Clear conversation"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Chat Viewport */}
      <div className="flex-1 overflow-y-auto rounded-2xl border border-amx-border bg-amx-surface p-4 sm:p-6 space-y-4">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-6 py-8">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-amx-cyan/20 to-amx-indigo/20 border border-amx-cyan/30 flex items-center justify-center text-amx-cyan">
              <Bot className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-amx-text">What are you stuck on today?</h2>
              <p className="text-xs sm:text-sm text-amx-muted mt-1 max-w-md mx-auto">
                Paste code snippets, compiler errors, DSA statements, or core CS questions for instant streaming help in {language}.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-w-3xl w-full">
              {STARTER_PROMPTS.map((sp) => {
                const Icon = sp.icon;
                return (
                  <button
                    key={sp.label}
                    type="button"
                    onClick={() => sendMessage(sp.prompt)}
                    className="rounded-xl border border-amx-border bg-amx-bg/60 p-4 text-left hover:border-amx-cyan/50 transition-colors group"
                  >
                    <Icon className="h-4 w-4 text-amx-cyan mb-2" />
                    <div className="text-xs font-semibold text-amx-text group-hover:text-amx-cyan">{sp.label}</div>
                    <div className="text-[11px] text-amx-muted mt-1 line-clamp-2">{sp.prompt}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`rounded-2xl px-4 py-3.5 text-sm max-w-[92%] ${
              m.role === 'user'
                ? 'ml-auto bg-amx-indigo/15 border border-amx-indigo/30 text-amx-text'
                : 'mr-auto bg-amx-bg/70 border border-amx-border'
            }`}
          >
            {m.role === 'assistant' ? (
              <>
                {m.content ? (
                  <MarkdownRenderer content={m.content} />
                ) : (
                  <span className="text-xs text-amx-muted animate-pulse">Generating response...</span>
                )}
                {m.providerLabel && (
                  <div className="mt-2 pt-2 border-t border-amx-border/50 text-[10px] text-amx-muted">
                    {m.providerLabel}
                  </div>
                )}
              </>
            ) : (
              <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
            )}
          </div>
        ))}

        {error && (
          <div className="rounded-xl border border-amx-rose/40 bg-amx-rose/10 px-4 py-2.5 text-xs text-amx-rose">
            {error}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="rounded-2xl border border-amx-border bg-amx-surface p-3 flex items-end gap-2.5"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
          rows={2}
          placeholder={`Ask a doubt or paste ${language} code (Shift+Enter for new line)...`}
          className="flex-1 resize-none rounded-xl border border-amx-border bg-amx-bg px-3.5 py-2.5 text-sm text-amx-text placeholder:text-amx-muted/60 focus:border-amx-cyan"
        />
        {loading ? (
          <button
            type="button"
            onClick={() => {
              abortRef.current?.abort();
              setLoading(false);
            }}
            className="h-11 px-4 rounded-xl bg-amx-rose text-white font-semibold text-xs inline-flex items-center gap-1.5"
          >
            <Square className="h-3.5 w-3.5" />
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="h-11 px-5 rounded-xl bg-gradient-to-r from-amx-cyan to-amx-indigo text-slate-950 font-semibold text-sm inline-flex items-center gap-1.5 hover:opacity-90 disabled:opacity-45"
          >
            <Send className="h-4 w-4" />
            Ask
          </button>
        )}
      </form>
    </div>
  );
};
