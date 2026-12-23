import React from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AIProviderContextProvider } from './context/AIProviderContext';
import { NavigationProvider, useNavigation } from './context/NavigationContext';
import { AppShell } from './components/layout/AppShell';
import { GlobalAssistantDrawer } from './components/assistant/GlobalAssistantDrawer';
import { HomePage } from './pages/HomePage';
import { NotesSummarizerPage } from './pages/NotesSummarizerPage';
import { DsaEnginePage } from './pages/DsaEnginePage';
import { RoadmapsPage } from './pages/RoadmapsPage';
import { InterviewPrepPage } from './pages/InterviewPrepPage';
import { FlashcardsPage } from './pages/FlashcardsPage';
import { DoubtSolverPage } from './pages/DoubtSolverPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const ActiveRouteView: React.FC = () => {
  const { route } = useNavigation();
  switch (route) {
    case 'notes':
      return <NotesSummarizerPage />;
    case 'dsa':
      return <DsaEnginePage />;
    case 'roadmaps':
      return <RoadmapsPage />;
    case 'interview':
      return <InterviewPrepPage />;
    case 'flashcards':
      return <FlashcardsPage />;
    case 'assistant':
      return <DoubtSolverPage />;
    case 'admin':
      return <AdminDashboardPage />;
    case 'home':
    default:
      return <HomePage />;
  }
};

export function App() {
  return (
    <ThemeProvider>
      <AIProviderContextProvider>
        <NavigationProvider>
          <AppShell>
            <ActiveRouteView />
          </AppShell>
          <GlobalAssistantDrawer />
        </NavigationProvider>
      </AIProviderContextProvider>
    </ThemeProvider>
  );
}

export default App;
