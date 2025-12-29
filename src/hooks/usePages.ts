/**
 * Pages Hook
 * 
 * React hook for fetching page data from the CMS.
 * Example implementation using useCMSData.
 * 
 * @example
 * import { usePages, usePage } from '@/hooks/usePages';
 * 
 * function PagesList() {
 *   const { pages, isLoading } = usePages();
 *   if (isLoading) return <div>Loading...</div>;
 *   return <ul>{pages.map(p => <li key={p._id}>{p.title}</li>)}</ul>;
 * }
 * 
 * function SinglePage({ slug }: { slug: string }) {
 *   const { page, isLoading } = usePage(slug);
 *   if (isLoading) return <div>Loading...</div>;
 *   if (!page) return <div>Page not found</div>;
 *   return <h1>{page.title}</h1>;
 * }
 */

import { useQuery } from '@tanstack/react-query';
import { useDataset } from '@/contexts/DatasetContext';
import { useCMSData } from './useCMSData';
import { fetchPages, fetchPageBySlug, Page, PagesData } from '@/services/pagesApiService';

// ===========================================
// Hooks
// ===========================================

/**
 * Fetch all pages
 */
export function usePages() {
  const result = useCMSData<PagesData>(
    ['pages'],
    fetchPages,
    { pages: [] }
  );

  return {
    pages: result.data.pages,
    isLoading: result.isLoading,
    error: result.error,
    refetch: result.refetch,
  };
}

/**
 * Fetch a single page by slug
 */
export function usePage(slug: string) {
  const { dataset, useDrafts } = useDataset();
  
  const result = useQuery({
    queryKey: ['page', slug, dataset, useDrafts],
    queryFn: () => fetchPageBySlug(slug),
    enabled: !!slug,
  });

  return {
    page: result.data?.page ?? null,
    isLoading: result.isLoading,
    error: result.error,
    refetch: result.refetch,
  };
}

