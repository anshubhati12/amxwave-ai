export type AppRoute =
  | 'home'
  | 'notes'
  | 'dsa'
  | 'roadmaps'
  | 'interview'
  | 'flashcards'
  | 'assistant'
  | 'admin';

export type AiProviderMode = 'shared';

export type AiTask =
  | 'assistant'
  | 'notes'
  | 'flashcards'
  | 'roadmap'
  | 'dsa'
  | 'interview'
  | 'quick_hint';

export interface AiUsage {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
}

export interface AiResponse {
  text: string;
  provider: AiProviderMode;
  label: string;
  usage?: AiUsage;
  remainingMin?: number;
  remainingDay?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  providerLabel?: string;
  language?: string;
}

export interface Flashcard {
  id: string;
  topic: string;
  question: string;
  answer: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  mastered?: boolean;
  needsReview?: boolean;
}

export interface FlashcardDeck {
  id: string;
  title: string;
  topic: string;
  createdAt: string;
  cards: Flashcard[];
}

export interface DsaQuestion {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  statement: string;
  constraints: string;
  example: string;
  hints: string[];
  approach: string;
  cppSolution: string;
  timeComplexity: string;
  spaceComplexity: string;
  similarQuestions: string[];
  sourceNote: string;
}

export interface DsaPattern {
  id: string;
  name: string;
  category: string;
  tagline: string;
  explanation: string;
  howToIdentify: string[];
  whenToUse: string[];
  stepByStep: string[];
  standardAlgorithm: string;
  timeComplexity: string;
  spaceComplexity: string;
  similarPatterns: string[];
  questions: DsaQuestion[];
}

export interface RoadmapStage {
  id: string;
  title: string;
  duration: string;
  summary: string;
  skills: string[];
  languages: string[];
  tools: string[];
  projects: string[];
  resources: Array<{ title: string; type: string; url: string }>;
  assignments: string[];
}

export interface CareerRoadmap {
  id: string;
  title: string;
  tagline: string;
  accent: 'cyan' | 'indigo' | 'emerald' | 'amber' | 'rose';
  realisticTimeline: string;
  targetRoles: string[];
  internshipPrep: string[];
  placementPrep: string[];
  stages: RoadmapStage[];
}

export interface InterviewQuestion {
  id: string;
  category: 'DSA' | 'DBMS' | 'OS' | 'CN' | 'OOP' | 'Languages' | 'HR' | 'Company';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  question: string;
  keyPoints: string[];
  sampleAnswer: string;
  followUp: string;
  companyTag?: string;
}
