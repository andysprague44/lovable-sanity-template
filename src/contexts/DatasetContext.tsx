/**
 * Dataset Context
 * 
 * Provides dataset switching functionality for preview/development environments.
 * Allows switching between production and preview Sanity datasets,
 * and toggling draft content visibility.
 * 
 * @example
 * // In App.tsx
 * import { DatasetProvider } from './contexts/DatasetContext';
 * 
 * function App() {
 *   return (
 *     <DatasetProvider storageKeyPrefix="mysite">
 *       <YourApp />
 *     </DatasetProvider>
 *   );
 * }
 * 
 * // In components
 * import { useDataset } from './contexts/DatasetContext';
 * 
 * function MyComponent() {
 *   const { dataset, setDataset, useDrafts, setUseDrafts } = useDataset();
 *   // ...
 * }
 */

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

// ===========================================
// Types
// ===========================================

export interface DatasetContextType {
  /** Current active dataset name */
  dataset: string;
  /** Set the active dataset */
  setDataset: (dataset: string) => void;
  /** Whether to include draft content */
  useDrafts: boolean;
  /** Toggle draft content inclusion */
  setUseDrafts: (useDrafts: boolean) => void;
  /** Reset to default settings */
  reset: () => void;
  /** Whether running in preview environment */
  isPreview: boolean;
}

export interface DatasetProviderProps {
  children: ReactNode;
  /** Prefix for localStorage keys (e.g., 'mysite' → 'mysite-admin-dataset') */
  storageKeyPrefix?: string;
  /** Default dataset name (default: 'production') */
  defaultDataset?: string;
  /** Default drafts setting (default: true) */
  defaultUseDrafts?: boolean;
}

// ===========================================
// Context
// ===========================================

const DatasetContext = createContext<DatasetContextType | undefined>(undefined);

// ===========================================
// Provider
// ===========================================

export function DatasetProvider({
  children,
  storageKeyPrefix = 'lovable-sanity',
  defaultDataset = 'production',
  defaultUseDrafts = true,
}: DatasetProviderProps) {
  // Storage keys
  const DATASET_KEY = `${storageKeyPrefix}-admin-dataset`;
  const DRAFTS_KEY = `${storageKeyPrefix}-admin-drafts`;

  // Detect preview environment
  const isPreview = typeof window !== 'undefined' && (
    window.location.hostname.includes('preview') ||
    window.location.hostname.includes('localhost') ||
    window.location.hostname.includes('vercel.app')
  );

  // Initialize state from localStorage
  const [dataset, setDatasetState] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(DATASET_KEY);
      return stored || defaultDataset;
    }
    return defaultDataset;
  });

  const [useDrafts, setUseDraftsState] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(DRAFTS_KEY);
      return stored === null ? defaultUseDrafts : stored === 'true';
    }
    return defaultUseDrafts;
  });

  // Sync across browser tabs
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === DATASET_KEY && e.newValue !== null) {
        setDatasetState(e.newValue);
      } else if (e.key === DRAFTS_KEY && e.newValue !== null) {
        setUseDraftsState(e.newValue === 'true');
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [DATASET_KEY, DRAFTS_KEY]);

  // Setters with localStorage sync
  const setDataset = useCallback((newDataset: string) => {
    const value = newDataset || defaultDataset;
    setDatasetState(value);
    if (typeof window !== 'undefined') {
      localStorage.setItem(DATASET_KEY, value);
    }
  }, [DATASET_KEY, defaultDataset]);

  const setUseDrafts = useCallback((value: boolean) => {
    setUseDraftsState(value);
    if (typeof window !== 'undefined') {
      localStorage.setItem(DRAFTS_KEY, String(value));
    }
  }, [DRAFTS_KEY]);

  // Reset to defaults
  const reset = useCallback(() => {
    setDataset(defaultDataset);
    setUseDrafts(defaultUseDrafts);
  }, [setDataset, setUseDrafts, defaultDataset, defaultUseDrafts]);

  const value: DatasetContextType = {
    dataset,
    setDataset,
    useDrafts,
    setUseDrafts,
    reset,
    isPreview,
  };

  return (
    <DatasetContext.Provider value={value}>
      {children}
    </DatasetContext.Provider>
  );
}

// ===========================================
// Hook
// ===========================================

/**
 * Hook to access dataset context
 * Returns safe defaults if used outside provider
 */
export function useDataset(): DatasetContextType {
  const context = useContext(DatasetContext);
  
  // Graceful fallback if context not available
  if (context === undefined) {
    return {
      dataset: 'production',
      setDataset: () => {},
      useDrafts: true,
      setUseDrafts: () => {},
      reset: () => {},
      isPreview: false,
    };
  }
  
  return context;
}

export default DatasetContext;

