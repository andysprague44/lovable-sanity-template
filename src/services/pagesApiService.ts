/**
 * Pages API Service
 * 
 * Service for fetching page data from the CMS.
 * Example implementation using the API service factory.
 */

import { createApiService, createQueryFetcher } from './createApiService';

// ===========================================
// Types
// ===========================================

export interface Page {
  _id: string;
  _type: string;
  title: string;
  slug: string;
  description?: string;
  content?: unknown; // Portable Text blocks
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    ogImage?: unknown;
  };
  _createdAt: string;
  _updatedAt: string;
}

export interface PagesData {
  pages: Page[];
}

export interface SinglePageData {
  page: Page | null;
}

// ===========================================
// Services
// ===========================================

/**
 * Fetch all pages
 */
export const getPages = createApiService<PagesData>(
  'pages-data',
  { pages: [] }
);

/**
 * Fetch a single page by slug
 */
export async function getPageBySlug(
  slug: string,
  dataset?: string | null,
  useDrafts: boolean = true
): Promise<Page | null> {
  const service = createApiService<SinglePageData>(
    'pages-data',
    { page: null }
  );
  
  const result = await service(dataset, useDrafts, {
    params: { slug },
  });
  
  return result.page;
}

// ===========================================
// React Query Fetchers
// ===========================================

/**
 * React Query compatible fetcher for pages
 * 
 * @example
 * const { data } = useQuery({
 *   queryKey: ['pages', dataset, useDrafts],
 *   queryFn: () => fetchPages({ dataset, useDrafts }),
 * });
 */
export const fetchPages = createQueryFetcher<PagesData>('pages-data');

/**
 * React Query compatible fetcher for single page
 */
export function fetchPageBySlug(slug: string) {
  return createQueryFetcher<SinglePageData>('pages-data')({ 
    params: { slug } 
  });
}

