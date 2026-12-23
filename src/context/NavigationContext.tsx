import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AppRoute } from '../types';
import { trackEvent } from '../services/analytics';

interface AssistantHandoff {
  prompt: string;
  contextLabel?: string;
}

interface FlashcardHandoff {
  topic: string;
  sourceText: string;
}

interface NavigationContextValue {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
  drawerOpen: boolean;
  openDrawer: (handoff?: AssistantHandoff) => void;
  closeDrawer: () => void;
  pendingAssistantHandoff: AssistantHandoff | null;
  consumeAssistantHandoff: () => AssistantHandoff | null;
  pendingFlashcardHandoff: FlashcardHandoff | null;
  sendToFlashcards: (topic: string, sourceText: string) => void;
  consumeFlashcardHandoff: () => FlashcardHandoff | null;
}

const VALID_ROUTES = new Set<AppRoute>([
  'home',
  'notes',
  'dsa',
  'roadmaps',
  'interview',
  'flashcards',
  'assistant',
  'admin',
]);

function readInitialRoute(): AppRoute {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase() as AppRoute;
  if (VALID_ROUTES.has(path)) return path;
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase() as AppRoute;
  if (VALID_ROUTES.has(hash)) return hash;
  return 'home';
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<AppRoute>(() => readInitialRoute());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingAssistantHandoff, setPendingAssistantHandoff] = useState<AssistantHandoff | null>(null);
  const [pendingFlashcardHandoff, setPendingFlashcardHandoff] = useState<FlashcardHandoff | null>(null);

  useEffect(() => {
    trackEvent('visit', route);
    const onPop = () => setRoute(readInitialRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    const nextPath = next === 'home' ? '/' : `/${next}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    trackEvent('feature', next);
  }, []);

  const openDrawer = useCallback((handoff?: AssistantHandoff) => {
    if (handoff) setPendingAssistantHandoff(handoff);
    setDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const consumeAssistantHandoff = useCallback(() => {
    const val = pendingAssistantHandoff;
    if (val) setPendingAssistantHandoff(null);
    return val;
  }, [pendingAssistantHandoff]);

  const sendToFlashcards = useCallback(
    (topic: string, sourceText: string) => {
      setPendingFlashcardHandoff({ topic, sourceText });
      navigate('flashcards');
    },
    [navigate],
  );

  const consumeFlashcardHandoff = useCallback(() => {
    const val = pendingFlashcardHandoff;
    if (val) setPendingFlashcardHandoff(null);
    return val;
  }, [pendingFlashcardHandoff]);

  return (
    <NavigationContext.Provider
      value={{
        route,
        navigate,
        drawerOpen,
        openDrawer,
        closeDrawer,
        pendingAssistantHandoff,
        consumeAssistantHandoff,
        pendingFlashcardHandoff,
        sendToFlashcards,
        consumeFlashcardHandoff,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
};

export function useNavigation() {
  const ctx = useContext(NavigationContext);
  if (!ctx) throw new Error('useNavigation must be used inside NavigationProvider');
  return ctx;
}
