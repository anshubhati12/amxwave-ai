import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Download,
  Loader2,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Shield,
  Sliders,
  Trash2,
} from 'lucide-react';
import { DSA_PATTERNS } from '../data/dsaPatterns';

interface AnalyticsPayload {
  analytics: {
    storageMode: 'kv-redis' | 'memory';
    totalVisitors: number;
    activeSessions: number;
    dailyTraffic: Record<string, number>;
    monthlyTraffic: Record<string, number>;
    featureUsage: Record<string, number>;
    aiRequests: {
      total: number;
      shared: number;
      errors: number;
      rateLimited: number;
      byTask: Record<string, number>;
      totalTokens: number;
      inputTokens: number;
      outputTokens: number;
    };
    popularDsaTopics: Record<string, number>;
    notesSummarizations: number;
    interviewSessions: number;
    flashcardGenerations: number;
    recentEvents: Array<{ ts: string; type: string; feature: string; detail?: string }>;
  };
  limits: {
    rateLimitPerMin: number;
    rateLimitPerDay: number;
    sessionLimitPerHour: number;
    maxInputChars: number;
    maxOutputTokens: number;
    requestTimeoutMs: number;
  };
  health: {
    sharedKeyConfigured: boolean;
    primaryModel: string;
    fastModel: string;
    storageMode: string;
    isProduction: boolean;
  };
}

interface LogEntry {
  id: string;
  ts: string;
  level: string;
  category: string;
  message: string;
}

export const AdminDashboardPage: React.FC = () => {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState('');

  // Login form
  const [username, setUsername] = useState('owner');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<'overview' | 'limits' | 'content' | 'logs'>('overview');
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [content, setContent] = useState<{
    dsa: Array<{ id: string; patternId: string; title: string; difficulty: string; summary: string }>;
    roadmaps: Array<{ id: string; title: string; timeline: string; summary: string }>;
  }>({ dsa: [], roadmaps: [] });
  const [limitsForm, setLimitsForm] = useState<AnalyticsPayload['limits'] | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loadingDash, setLoadingDash] = useState(false);

  // Add DSA form
  const [newDsaTitle, setNewDsaTitle] = useState('');
  const [newDsaPattern, setNewDsaPattern] = useState(DSA_PATTERNS[0].id);
  const [newDsaDiff, setNewDsaDiff] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [newDsaSummary, setNewDsaSummary] = useState('');
  const [newDsaCpp, setNewDsaCpp] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoadingDash(true);
    try {
      const [aRes, lRes, cRes] = await Promise.all([
        fetch('/api/admin/analytics'),
        fetch('/api/admin/logs'),
        fetch('/api/admin/content'),
      ]);
      if (aRes.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (aRes.ok) {
        const json = (await aRes.json()) as AnalyticsPayload;
        setData(json);
        setLimitsForm(json.limits);
      }
      if (lRes.ok) {
        const lJson = (await lRes.json()) as { logs?: LogEntry[] };
        setLogs(lJson.logs || []);
      }
      if (cRes.ok) {
        const cJson = (await cRes.json()) as typeof content;
        setContent({ dsa: cJson.dsa || [], roadmaps: cJson.roadmaps || [] });
      }
    } finally {
      setLoadingDash(false);
    }
  }, []);

  useEffect(() => {
    fetch('/api/admin/me')
      .then((r) => (r.ok ? r.json() : { authenticated: false }))
      .then((me) => {
        if (me.authenticated) {
          setAuthenticated(true);
          setAdminUser(me.username || 'owner');
          loadDashboard();
        }
      })
      .finally(() => setAuthChecked(true));
  }, [loadDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const json = (await res.json()) as { authenticated?: boolean; username?: string; error?: string };
      if (!res.ok) {
        setAuthError(json.error || 'Login failed.');
        return;
      }
      setAuthenticated(true);
      setAdminUser(json.username || username);
      setPassword('');
      await loadDashboard();
    } catch {
      setAuthError('Could not contact admin authentication endpoint.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthenticated(false);
    setData(null);
  };

  const handleSaveLimits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!limitsForm) return;
    setStatusMsg(null);
    const res = await fetch('/api/admin/limits', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(limitsForm),
    });
    if (res.ok) {
      setStatusMsg('Runtime rate limits updated successfully.');
      loadDashboard();
    } else {
      setStatusMsg('Failed to update limits.');
    }
  };

  const handleAddDsa = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'dsa',
        patternId: newDsaPattern,
        title: newDsaTitle,
        difficulty: newDsaDiff,
        summary: newDsaSummary,
        cppSolution: newDsaCpp,
      }),
    });
    if (res.ok) {
      setNewDsaTitle('');
      setNewDsaSummary('');
      setNewDsaCpp('');
      setStatusMsg('Published new DSA problem to the live engine.');
      loadDashboard();
    }
  };

  const handleDeleteDsa = async (id: string) => {
    await fetch(`/api/admin/content?kind=dsa&id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    loadDashboard();
  };

  if (!authChecked) {
    return (
      <div className="py-24 flex justify-center">
        <Loader2 className="h-6 w-6 text-amx-cyan animate-spin" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto py-12 animate-fade-up">
        <div className="rounded-3xl border border-amx-border bg-amx-surface p-7 space-y-5 shadow-xl">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amx-indigo/15 border border-amx-indigo/40 text-amx-indigo">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="font-display text-xl font-bold text-amx-text">Owner Admin Sign In</h1>
            <p className="text-xs text-amx-muted leading-relaxed">
              Completely separate from public student access. Secured by server-side HttpOnly session cookies — never use a personal Gmail password.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label htmlFor="adm-user" className="block text-xs font-medium text-amx-muted mb-1">Admin Username</label>
              <input
                id="adm-user"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-amx-border bg-amx-bg px-3.5 py-2.5 text-sm text-amx-text focus:border-amx-indigo"
              />
            </div>
            <div>
              <label htmlFor="adm-pass" className="block text-xs font-medium text-amx-muted mb-1">Admin Passphrase</label>
              <input
                id="adm-pass"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-amx-border bg-amx-bg px-3.5 py-2.5 text-sm text-amx-text focus:border-amx-indigo"
              />
            </div>

            {authError && (
              <div className="rounded-xl border border-amx-rose/40 bg-amx-rose/10 p-3 text-xs text-amx-rose flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn || !password}
              className="w-full rounded-xl bg-amx-indigo py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              {loggingIn && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign In to Admin Console
            </button>
          </form>

          <p className="text-[11px] text-amx-muted text-center">
            Configure <code className="font-mono text-amx-cyan">ADMIN_PASSWORD</code> (or <code className="font-mono text-amx-cyan">ADMIN_PASSWORD_HASH</code>) and <code className="font-mono text-amx-cyan">ADMIN_SESSION_SECRET</code> in Vercel environment variables.
          </p>
        </div>
      </div>
    );
  }

  const a = data?.analytics;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-amx-text inline-flex items-center gap-2.5">
            <Shield className="h-6 w-6 text-amx-indigo" />
            AMXWAVE Admin Console
          </h1>
          <p className="text-xs text-amx-muted mt-1">
            Signed in as <strong className="text-amx-text">{adminUser}</strong> · Storage: {a?.storageMode || 'loading'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/admin/analytics?export=csv"
            className="inline-flex items-center gap-1.5 rounded-xl border border-amx-border bg-amx-surface px-3 py-2 text-xs font-medium text-amx-text hover:border-amx-cyan/50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amx-border bg-amx-surface px-3 py-2 text-xs font-medium text-amx-text hover:border-amx-cyan/50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingDash ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amx-rose/40 bg-amx-rose/10 px-3 py-2 text-xs font-medium text-amx-rose hover:bg-amx-rose/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overview', label: 'Analytics & Health', icon: Activity },
          { id: 'limits', label: 'Usage Limits', icon: Sliders },
          { id: 'content', label: 'Manage DSA Content', icon: Plus },
          { id: 'logs', label: 'System Logs', icon: Shield },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as typeof activeTab)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                activeTab === t.id
                  ? 'border-amx-indigo bg-amx-indigo/15 text-amx-indigo'
                  : 'border-amx-border bg-amx-surface text-amx-muted hover:text-amx-text'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-amx-emerald/40 bg-amx-emerald/10 px-4 py-2.5 text-xs text-amx-emerald">
          {statusMsg}
        </div>
      )}

      {activeTab === 'overview' && a && data && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Visitors', val: a.totalVisitors },
              { label: 'Active Sessions (30m)', val: a.activeSessions },
              { label: 'Shared AI Requests', val: a.aiRequests.shared },
              { label: 'Total Tokens Used', val: a.aiRequests.totalTokens.toLocaleString() },
              { label: 'API Errors', val: a.aiRequests.errors },
              { label: 'Rate Limited Hits', val: a.aiRequests.rateLimited },
              { label: 'Notes Summaries', val: a.notesSummarizations },
              { label: 'Interview Sessions', val: a.interviewSessions },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-amx-border bg-amx-surface p-4">
                <div className="text-xs text-amx-muted">{k.label}</div>
                <div className="font-display text-2xl font-bold text-amx-text mt-1">{k.val}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-amx-border bg-amx-surface p-5 space-y-2.5 text-xs">
              <h2 className="font-display text-sm font-bold text-amx-text">Backend Health</h2>
              <div className="flex justify-between"><span>Shared GEMINI_API_KEY:</span><span className={data.health.sharedKeyConfigured ? 'text-amx-emerald font-semibold' : 'text-amx-amber font-semibold'}>{data.health.sharedKeyConfigured ? 'Configured' : 'Missing'}</span></div>
              <div className="flex justify-between"><span>Primary Model:</span><span className="font-mono text-amx-cyan">{data.health.primaryModel}</span></div>
              <div className="flex justify-between"><span>Fast Model:</span><span className="font-mono text-amx-cyan">{data.health.fastModel}</span></div>
              <div className="flex justify-between"><span>Storage Backend:</span><span className="font-mono">{data.health.storageMode}</span></div>
            </div>

            <div className="rounded-2xl border border-amx-border bg-amx-surface p-5 space-y-2 text-xs">
              <h2 className="font-display text-sm font-bold text-amx-text">Popular DSA Topics</h2>
              {Object.entries(a.popularDsaTopics).length === 0 ? (
                <p className="text-amx-muted">No DSA topic views recorded yet.</p>
              ) : (
                Object.entries(a.popularDsaTopics)
                  .sort((x, y) => y[1] - x[1])
                  .slice(0, 6)
                  .map(([topic, cnt]) => (
                    <div key={topic} className="flex justify-between">
                      <span>{topic}</span>
                      <span className="font-mono text-amx-cyan">{cnt}</span>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'limits' && limitsForm && (
        <form onSubmit={handleSaveLimits} className="rounded-2xl border border-amx-border bg-amx-surface p-6 max-w-2xl space-y-4">
          <h2 className="font-display text-base font-bold text-amx-text">Shared AMXWAVE AI Quota Controls</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(
              [
                ['rateLimitPerMin', 'Requests / Min / IP'],
                ['rateLimitPerDay', 'Requests / Day / IP'],
                ['sessionLimitPerHour', 'Requests / Hour / Session'],
                ['maxInputChars', 'Max Input Characters'],
                ['maxOutputTokens', 'Max Output Tokens'],
                ['requestTimeoutMs', 'Timeout (ms)'],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label className="block text-xs text-amx-muted mb-1">{label}</label>
                <input
                  type="number"
                  value={limitsForm[key]}
                  onChange={(e) => setLimitsForm({ ...limitsForm, [key]: Number(e.target.value) })}
                  className="w-full rounded-xl border border-amx-border bg-amx-bg px-3 py-2 text-sm text-amx-text"
                />
              </div>
            ))}
          </div>
          <button type="submit" className="rounded-xl bg-amx-indigo px-5 py-2 text-sm font-semibold text-white hover:opacity-90">
            Save Runtime Limits
          </button>
        </form>
      )}

      {activeTab === 'content' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <form onSubmit={handleAddDsa} className="rounded-2xl border border-amx-border bg-amx-surface p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-amx-text">Publish Custom DSA Problem</h2>
            <input
              type="text"
              required
              value={newDsaTitle}
              onChange={(e) => setNewDsaTitle(e.target.value)}
              placeholder="Problem title"
              className="w-full rounded-xl border border-amx-border bg-amx-bg px-3 py-2 text-sm text-amx-text"
            />
            <div className="grid grid-cols-2 gap-2">
              <select value={newDsaPattern} onChange={(e) => setNewDsaPattern(e.target.value)} className="rounded-xl border border-amx-border bg-amx-bg px-3 py-2 text-xs text-amx-text">
                {DSA_PATTERNS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <select value={newDsaDiff} onChange={(e) => setNewDsaDiff(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')} className="rounded-xl border border-amx-border bg-amx-bg px-3 py-2 text-xs text-amx-text">
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <textarea
              required
              rows={3}
              value={newDsaSummary}
              onChange={(e) => setNewDsaSummary(e.target.value)}
              placeholder="Problem statement & pattern takeaway"
              className="w-full rounded-xl border border-amx-border bg-amx-bg px-3 py-2 text-xs text-amx-text"
            />
            <textarea
              rows={4}
              value={newDsaCpp}
              onChange={(e) => setNewDsaCpp(e.target.value)}
              placeholder="Optional C++ solution"
              className="w-full rounded-xl border border-amx-border bg-amx-bg px-3 py-2 text-xs font-mono text-amx-text"
            />
            <button type="submit" className="rounded-xl bg-amx-cyan px-4 py-2 text-xs font-semibold text-slate-950">
              Publish to DSA Bank
            </button>
          </form>

          <div className="rounded-2xl border border-amx-border bg-amx-surface p-5 space-y-2.5">
            <h2 className="font-display text-base font-bold text-amx-text">Custom Published Items ({content.dsa.length})</h2>
            {content.dsa.length === 0 ? (
              <p className="text-xs text-amx-muted">No custom problems published yet.</p>
            ) : (
              content.dsa.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-2 rounded-xl border border-amx-border bg-amx-bg/50 p-3 text-xs">
                  <div>
                    <div className="font-semibold text-amx-text">{item.title}</div>
                    <div className="text-amx-muted">{item.patternId} · {item.difficulty}</div>
                  </div>
                  <button type="button" onClick={() => handleDeleteDsa(item.id)} className="text-amx-muted hover:text-amx-rose">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="rounded-2xl border border-amx-border bg-amx-surface p-5 space-y-2 max-h-[520px] overflow-y-auto">
          <h2 className="font-display text-base font-bold text-amx-text mb-2">Sanitized System Logs</h2>
          {logs.length === 0 ? (
            <p className="text-xs text-amx-muted">No events logged yet.</p>
          ) : (
            logs.map((l) => (
              <div key={l.id} className="flex flex-wrap items-center gap-2 border-b border-amx-border/50 pb-2 text-xs font-mono">
                <span className="text-amx-muted">{new Date(l.ts).toLocaleString()}</span>
                <span className={l.level === 'error' ? 'text-amx-rose' : l.level === 'warn' ? 'text-amx-amber' : 'text-amx-emerald'}>
                  [{l.level.toUpperCase()}]
                </span>
                <span className="text-amx-cyan">{l.category}</span>
                <span className="text-amx-text font-sans">{l.message}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
