/**
 * API Service Factory
 * 
 * Creates standardized API service functions for fetching CMS data.
 * Handles dataset switching, draft content, error handling, and type safety.
 * 
 * @example
 * // Define your types
 * interface Page {
 *   _id: string;
 *   title: string;
 *   slug: string;
 * }
 * 
 * // Create a service
 * export const getPages = createApiService<{ pages: Page[] }>('pages-data');
 * 
 * // Use in components
 * const { pages } = await getPages('preview', true);
 */

import { buildApiUrl, DEFAULT_FETCH_OPTIONS, FETCH_CACHE_MODE } from '@/config/api';

// ===========================================
// Types
// ===========================================

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

export interface ApiServiceOptions {
  /** Additional query parameters */
  params?: Record<string, string | boolean | null | undefined>;
  /** Override fetch options */
  fetchOptions?: RequestInit;
  /** Custom error handler */
  onError?: (error: Error) => void;
}

export interface FetchOptions {
  dataset?: string | null;
  useDrafts?: boolean;
  params?: Record<string, string | boolean | null | undefined>;
}

// ===========================================
// Service Factory
// ===========================================

/**
 * Create a typed API service function
 * 
 * @param endpoint - API endpoint name (e.g., 'pages-data')
 * @param defaultValue - Default value to return on error
 * @returns Async function that fetches and returns typed data
 */
export function createApiService<T>(
  endpoint: string,
  defaultValue: T
) {
  return async function fetchData(
    dataset?: string | null,
    useDrafts: boolean = true,
    options?: ApiServiceOptions
  ): Promise<T> {
    try {
      // Build query parameters
      const queryParams: Record<string, string | boolean | null | undefined> = {
        ...options?.params,
      };
      
      if (dataset) {
        queryParams.dataset = dataset;
      }
      
      if (!useDrafts) {
        queryParams.drafts = 'false';
      }

      // Build URL
      const url = buildApiUrl(endpoint, queryParams);

      // Fetch data
      const response = await fetch(url, {
        ...DEFAULT_FETCH_OPTIONS,
        ...options?.fetchOptions,
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      const result: ApiResponse<T> = await response.json();

      if (!result.success) {
        throw new Error('API returned unsuccessful response');
      }

      return result.data;
      
    } catch (error) {
      console.error(`Error fetching ${endpoint}:`, error);
      
      if (options?.onError && error instanceof Error) {
        options.onError(error);
      }
      
      return defaultValue;
    }
  };
}

/**
 * Create a React Query compatible fetcher
 * 
 * @param endpoint - API endpoint name
 * @returns Function compatible with useQuery
 * 
 * @example
 * const fetchPages = createQueryFetcher<{ pages: Page[] }>('pages-data');
 * 
 * const { data } = useQuery({
 *   queryKey: ['pages', dataset, useDrafts],
 *   queryFn: () => fetchPages({ dataset, useDrafts }),
 * });
 */
export function createQueryFetcher<T>(endpoint: string) {
  return async function fetcher(options?: FetchOptions): Promise<T> {
    const queryParams: Record<string, string | boolean | null | undefined> = {
      ...options?.params,
    };
    
    if (options?.dataset) {
      queryParams.dataset = options.dataset;
    }
    
    if (options?.useDrafts === false) {
      queryParams.drafts = 'false';
    }

    const url = buildApiUrl(endpoint, queryParams);

    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: FETCH_CACHE_MODE,
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const result: ApiResponse<T> = await response.json();

    if (!result.success) {
      throw new Error('API returned unsuccessful response');
    }

    return result.data;
  };
}

