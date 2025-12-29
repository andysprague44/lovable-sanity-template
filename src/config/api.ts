/**
 * API Configuration
 * 
 * Centralized configuration for API requests to the backend.
 * Handles base URL resolution and cache settings.
 */

// ===========================================
// API Base URL
// ===========================================

/**
 * Resolve the API base URL
 * 
 * Priority:
 * 1. VITE_API_BASE_URL environment variable (set in Vercel for production)
 * 2. Empty string (relative URLs - works with Vite proxy in dev)
 */
export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL || '';

// ===========================================
// Cache Configuration
// ===========================================

/**
 * Determine if API caching should be disabled
 * 
 * Caching is disabled when:
 * - VITE_DISABLE_API_CACHE is set to 'true'
 * - Running on a preview/staging URL
 * - Running on localhost
 */
const isPreviewUrl = typeof window !== 'undefined' && (
  window.location.hostname.includes('preview') ||
  window.location.hostname.includes('localhost') ||
  window.location.hostname.includes('.vercel.app')
);

const shouldDisableCache = 
  import.meta.env.VITE_DISABLE_API_CACHE === 'true' || 
  isPreviewUrl;

/**
 * Fetch cache mode
 * - 'no-store': Always fetch fresh data (preview/development)
 * - 'default': Use browser default caching (production)
 */
export const FETCH_CACHE_MODE: RequestCache = shouldDisableCache ? 'no-store' : 'default';

// ===========================================
// Sanity Configuration
// ===========================================

export const SANITY_CONFIG = {
  projectId: import.meta.env.VITE_SANITY_PROJECT_ID || '',
  dataset: import.meta.env.VITE_SANITY_DATASET || 'production',
  apiVersion: import.meta.env.VITE_SANITY_API_VERSION || '2023-08-01',
} as const;

// ===========================================
// Helper Functions
// ===========================================

/**
 * Build API URL with query parameters
 * 
 * @param endpoint - API endpoint path (without /api prefix)
 * @param params - Query parameters object
 * @returns Full URL string
 * 
 * @example
 * buildApiUrl('pages-data', { slug: 'about', dataset: 'preview' })
 * // => 'https://example.com/api/pages-data?slug=about&dataset=preview'
 */
export function buildApiUrl(
  endpoint: string, 
  params?: Record<string, string | boolean | null | undefined>
): string {
  const baseUrl = API_BASE_URL || '';
  const url = new URL(`${baseUrl}/api/${endpoint}`, window.location.origin);
  
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }
  
  return url.toString();
}

/**
 * Standard fetch options for API requests
 */
export const DEFAULT_FETCH_OPTIONS: RequestInit = {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
  },
  cache: FETCH_CACHE_MODE,
};

