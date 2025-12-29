/**
 * Generic CMS Data Hook
 * 
 * A reusable hook for fetching CMS data with dataset switching support.
 * Uses React Query for caching and state management.
 * 
 * @example
 * import { useCMSData } from '@/hooks/useCMSData';
 * import { fetchPages } from '@/services/pagesApiService';
 * 
 * function PagesList() {
 *   const { data, isLoading, error, refetch } = useCMSData(
 *     ['pages'],
 *     fetchPages,
 *     { pages: [] }
 *   );
 *   
 *   if (isLoading) return <div>Loading...</div>;
 *   return <ul>{data.pages.map(p => <li key={p._id}>{p.title}</li>)}</ul>;
 * }
 */

import { useQuery, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import { useDataset } from '@/contexts/DatasetContext';
import { FetchOptions } from '@/services/createApiService';

// ===========================================
// Types
// ===========================================

export type CMSFetcher<T> = (options?: FetchOptions) => Promise<T>;

export interface UseCMSDataOptions<T> extends Omit<UseQueryOptions<T, Error>, 'queryKey' | 'queryFn'> {
  /** Override the dataset from context */
  overrideDataset?: string;
  /** Override the drafts setting from context */
  overrideDrafts?: boolean;
  /** Additional query parameters */
  params?: Record<string, string | boolean | null | undefined>;
}

// ===========================================
// Hook
// ===========================================

/**
 * Fetch CMS data with automatic dataset switching
 * 
 * @param queryKey - React Query cache key (array)
 * @param fetcher - Async function that fetches data
 * @param defaultValue - Default value while loading or on error
 * @param options - Additional options
 * @returns React Query result with typed data
 */
export function useCMSData<T>(
  queryKey: string[],
  fetcher: CMSFetcher<T>,
  defaultValue: T,
  options?: UseCMSDataOptions<T>
): UseQueryResult<T, Error> & { data: T } {
  const { dataset, useDrafts } = useDataset();
  
  // Use overrides if provided, otherwise use context values
  const activeDataset = options?.overrideDataset ?? dataset;
  const activeDrafts = options?.overrideDrafts ?? useDrafts;
  
  // Build the full query key including dataset state
  const fullQueryKey = [...queryKey, activeDataset, activeDrafts];
  
  const query = useQuery<T, Error>({
    queryKey: fullQueryKey,
    queryFn: () => fetcher({
      dataset: activeDataset,
      useDrafts: activeDrafts,
      params: options?.params,
    }),
    ...options,
  });

  // Ensure data is never undefined
  return {
    ...query,
    data: query.data ?? defaultValue,
  } as UseQueryResult<T, Error> & { data: T };
}

/**
 * Simplified hook for common use cases
 * Automatically invalidates cache when dataset/drafts change
 */
export function useCMSQuery<T>(
  key: string,
  fetcher: CMSFetcher<T>,
  defaultValue: T
) {
  return useCMSData([key], fetcher, defaultValue);
}

