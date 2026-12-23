import React from 'react';
import {
  Bot,
  Compass,
  FileText,
  Home,
  Layers,
  Menu,
  MessageSquareCode,
  Mic,
  Moon,
  Shield,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import type { AppRoute } from '../../types';
import { useNavigation } from '../../context/NavigationContext';
import { useTheme } from '../../context/ThemeContext';
import { useAIProvider } from '../../context/AIProviderContext';
import { BrandLogo } from '../ui/BrandLogo';

const NAV_ITEMS: Array<{ id: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Overview', icon: Home },
  { id: 'notes', label: 'Notes Summarizer', icon: FileText },
  { id: 'dsa', label: 'DSA Patterns', icon: MessageSquareCode },
  { id: 'roadmaps', label: 'Career Roadmaps', icon: Compass },
  { id: 'interview', label: 'Interview Prep', icon: Mic },
  { id: 'flashcards', label: 'Flashcards', icon: Layers },
  { id: 'assistant', label: 'Doubt Solver', icon: Bot },
];

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { route, navigate, openDrawer } = useNavigation();
  const { theme, toggleTheme } = useTheme();
  const { providerLabel } = useAIProvider();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const handleNav = (id: AppRoute) => {
    navigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-amx-bg text-amx-text">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-amx-border bg-amx-surface/95 backdrop-blur-md z-30 no-print">
        <div className="px-5 py-5 border-b border-amx-border/80">
          <button type="button" onClick={() => handleNav('home')} className="text-left">
            <BrandLogo />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-r from-amx-cyan/15 to-amx-indigo/10 text-amx-cyan border border-amx-cyan/30'
                    : 'text-amx-muted hover:text-amx-text hover:bg-amx-elevated/70 border border-transparent'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-amx-border/80 space-y-2">
          <div className="w-full flex items-center gap-2.5 rounded-xl border border-amx-cyan/30 bg-amx-cyan/5 px-3 py-2.5 text-left text-xs text-amx-cyan">
            <Sparkles className="h-4 w-4 shrink-0" />
            <div className="min-w-0">
              <div className="font-semibold truncate">AMXWAVE AI</div>
              <div className="text-[10px] opacity-80 truncate">
                {providerLabel}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleNav('admin')}
            className={`w-full flex items-center justify-between rounded-lg px-3 py-1.5 text-[11px] transition-colors ${
              route === 'admin'
                ? 'bg-amx-elevated text-amx-text font-medium'
                : 'text-amx-muted hover:text-amx-text hover:bg-amx-elevated/50'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5" />
              Owner Admin
            </span>
            <span className="text-[10px] opacity-60">Separate Login</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 px-4 sm:px-6 border-b border-amx-border amx-glass no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden rounded-lg p-2 text-amx-muted hover:text-amx-text hover:bg-amx-elevated"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div className="lg:hidden">
              <button type="button" onClick={() => handleNav('home')}>
                <BrandLogo compact />
              </button>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-amx-muted truncate">
              <span className="inline-flex h-2 w-2 rounded-full bg-amx-emerald animate-pulse-soft" />
              <span className="font-medium text-amx-text">{providerLabel}</span>
              <span className="hidden md:inline text-amx-muted">· Free public student access</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl border border-amx-border bg-amx-elevated/60 p-2 text-amx-muted hover:text-amx-text hover:border-amx-cyan/50 transition-colors"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {route !== 'assistant' && route !== 'admin' && (
              <button
                type="button"
                onClick={() => openDrawer()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amx-cyan to-amx-indigo px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:opacity-90 transition-opacity shadow-sm"
              >
                <Bot className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Ask AI</span>
              </button>
            )}
          </div>
        </header>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 top-16 z-30 bg-black/60 backdrop-blur-sm no-print" onClick={() => setMobileMenuOpen(false)}>
            <nav
              className="w-72 max-w-[85vw] h-full bg-amx-surface border-r border-amx-border p-4 space-y-1.5 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      active
                        ? 'bg-amx-cyan/15 text-amx-cyan border border-amx-cyan/30'
                        : 'text-amx-muted hover:text-amx-text hover:bg-amx-elevated'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
              <div className="pt-4 mt-4 border-t border-amx-border">
                <button
                  type="button"
                  onClick={() => handleNav('admin')}
                  className="w-full flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs text-amx-muted hover:text-amx-text hover:bg-amx-elevated"
                >
                  <Shield className="h-4 w-4" />
                  Owner Admin Dashboard
                </button>
              </div>
            </nav>
          </div>
        )}

        <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>

        <footer className="border-t border-amx-border/60 px-4 sm:px-6 lg:px-8 py-4 text-xs text-amx-muted flex flex-wrap items-center justify-between gap-2 no-print">
          <span>© {new Date().getFullYear()} AMXWAVE AI — Open student learning workspace. No mandatory signup.</span>
          <span className="inline-flex items-center gap-1.5">
            {providerLabel}
            <span>·</span>
            <button type="button" onClick={() => handleNav('admin')} className="hover:text-amx-cyan">
              Admin
            </button>
          </span>
        </footer>
      </div>
    </div>
  );
};
