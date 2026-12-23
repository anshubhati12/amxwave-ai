import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import type { ChatMessage } from '../../types';
import { useNavigation } from '../../context/NavigationContext';
import { useAIProvider } from '../../context/AIProviderContext';
import { generateAiResponse } from '../../services/ai/aiService';
import { getChatHistory, saveChatHistory } from '../../services/storage';
import { MarkdownRenderer } from '../ui/MarkdownRenderer';

const SYSTEM_PROMPT = `You are AMXWAVE AI, an expert B.Tech CSE engineering tutor and coding coach.
Explain concepts clearly, step by step, preserving technical accuracy.
When students paste code or errors, diagnose root causes first, show the clean fix, and note time/space complexity.
Support C++, Python, Java, and JavaScript examples.`;

export const GlobalAssistantDrawer: React.FC = () => {
  const { drawerOpen, closeDrawer, consumeAssistantHandoff } = useNavigation();
  const { providerLabel } = useAIProvider();

  const [messages, setMessages] = useState<ChatMessage[]>(() => getChatHistory());
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState<'C++' | 'Python' | 'Java' | 'JavaScript'>('C++');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveChatHistory(messages);
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!drawerOpen) return;
    const handoff = consumeAssistantHandoff();
    if (handoff?.prompt) {
      setInput(handoff.prompt);
    }
  }, [drawerOpen, consumeAssistantHandoff]);

  if (!drawerOpen) return null;

  const handleStop = () => {
    abortRef.current?.abort();
    setLoading(false);
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `m_${Date.now()}_u`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
      language,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    const botId = `m_${Date.now()}_a`;
    setMessages((prev) => [
      ...prev,
      { id: botId, role: 'assistant', content: '', timestamp: new Date().toISOString(), providerLabel },
    ]);

    const recentContext = nextHistory
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Student' : 'AMXWAVE AI'}: ${m.content}`)
      .join('\n\n');

    const prompt = `Preferred code language: ${language}\n\nConversation:\n${recentContext}`;

    const ctrl = new AbortController();
    abortRef.current = ctrl;

    try {
      const resp = await generateAiResponse({
        task: 'assistant',
        prompt,
        systemInstruction: SYSTEM_PROMPT,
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
        const msg = err instanceof Error ? err.message : 'Unable to reach AI right now.';
        setError(msg);
        setMessages((prev) => prev.filter((m) => !(m.id === botId && !m.content)));
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/50 backdrop-blur-[2px] no-print" onClick={closeDrawer}>
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-amx-border bg-amx-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        aria-label="AMXWAVE AI Doubt Solver"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-amx-border">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amx-cyan/15 text-amx-cyan">
              <Bot className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold text-amx-text">AMXWAVE Doubt Assistant</h2>
              <span className="inline-flex items-center gap-1 text-[11px] text-amx-muted">
                <Sparkles className="h-3 w-3 text-amx-cyan" />
                {providerLabel}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => setMessages([])}
                className="rounded-lg p-1.5 text-amx-muted hover:text-amx-rose hover:bg-amx-elevated"
                title="Clear chat history"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={closeDrawer}
              className="rounded-lg p-1.5 text-amx-muted hover:text-amx-text hover:bg-amx-elevated"
              aria-label="Close assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-4 py-2 border-b border-amx-border/60 bg-amx-bg/40">
          <span className="text-[11px] text-amx-muted mr-1">Language:</span>
          {(['C++', 'Python', 'Java', 'JavaScript'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setLanguage(lang)}
              className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
                language === lang
                  ? 'bg-amx-cyan/20 text-amx-cyan border border-amx-cyan/40'
                  : 'text-amx-muted hover:bg-amx-elevated'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 && (
            <div className="rounded-xl border border-dashed border-amx-border p-5 text-center space-y-2 mt-6">
              <Sparkles className="h-6 w-6 text-amx-cyan mx-auto" />
              <p className="text-sm font-medium text-amx-text">Ask any engineering or coding doubt</p>
              <p className="text-xs text-amx-muted">
                Debug errors, understand DSA patterns, revise OS/DBMS/CN, or request step-by-step code walkthroughs.
              </p>
            </div>
          )}

          {messages.map((m) => (
            <div
              key={m.id}
              className={`rounded-xl px-3.5 py-2.5 text-sm ${
                m.role === 'user'
                  ? 'ml-8 bg-amx-indigo/15 border border-amx-indigo/30 text-amx-text'
                  : 'mr-4 bg-amx-elevated/70 border border-amx-border'
              }`}
            >
              {m.role === 'assistant' ? (
                <>
                  {m.content ? (
                    <MarkdownRenderer content={m.content} />
                  ) : (
                    <span className="text-xs text-amx-muted animate-pulse">Thinking...</span>
                  )}
                  {m.providerLabel && (
                    <p className="mt-1.5 text-[10px] text-amx-muted">{m.providerLabel}</p>
                  )}
                </>
              ) : (
                <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
              )}
            </div>
          ))}

          {error && (
            <div className="rounded-xl border border-amx-rose/40 bg-amx-rose/10 px-3 py-2 text-xs text-amx-rose">
              {error}
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form onSubmit={handleSend} className="border-t border-amx-border p-3 bg-amx-bg/60">
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              rows={2}
              placeholder="Ask a doubt or paste code..."
              className="flex-1 resize-none rounded-xl border border-amx-border bg-amx-surface px-3 py-2 text-sm text-amx-text placeholder:text-amx-muted/60 focus:border-amx-cyan"
            />
            {loading ? (
              <button
                type="button"
                onClick={handleStop}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amx-rose text-white hover:opacity-90"
                aria-label="Stop response"
              >
                <Square className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amx-cyan text-slate-950 font-semibold hover:opacity-90 disabled:opacity-40"
                aria-label="Send question"
              >
                <Send className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>
      </aside>
    </div>
  );
};
