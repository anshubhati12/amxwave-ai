import type { AiProviderMode, AiResponse, AiTask } from '../../types';

export interface AiGenerateOptions {
  task: AiTask;
  prompt: string;
  systemInstruction?: string;
  maxOutputTokens?: number;
  stream?: boolean;
  onDelta?: (chunk: string) => void;
  signal?: AbortSignal;
}

export interface SharedStatus {
  sharedAvailable: boolean;
  providerLabel: string;
  limits: {
    rateLimitPerMin: number;
    rateLimitPerDay: number;
    maxInputChars: number;
    maxOutputTokens: number;
  };
}

export interface AiProviderAdapter {
  readonly mode: AiProviderMode;
  readonly label: string;
  generate(options: AiGenerateOptions): Promise<AiResponse>;
}
