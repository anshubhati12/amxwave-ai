import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchSharedAiStatus } from '../services/ai/sharedProvider';
import type { SharedStatus } from '../services/ai/types';

interface AIProviderContextValue {
  providerLabel: string;
  sharedStatus: SharedStatus | null;
  refreshSharedStatus: () => Promise<void>;
}

const AIProviderContext = createContext<AIProviderContextValue | null>(null);

export const AIProviderContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sharedStatus, setSharedStatus] = useState<SharedStatus | null>(null);

  const refreshSharedStatus = useCallback(async () => {
    try {
      const status = await fetchSharedAiStatus();
      setSharedStatus(status);
    } catch {
      setSharedStatus(null);
    }
  }, []);

  useEffect(() => {
    refreshSharedStatus();
  }, [refreshSharedStatus]);

  return (
    <AIProviderContext.Provider
      value={{
        providerLabel: 'Powered by AMXWAVE AI',
        sharedStatus,
        refreshSharedStatus,
      }}
    >
      {children}
    </AIProviderContext.Provider>
  );
};

export function useAIProvider() {
  const ctx = useContext(AIProviderContext);
  if (!ctx) throw new Error('useAIProvider must be used inside AIProviderContextProvider');
  return ctx;
}
