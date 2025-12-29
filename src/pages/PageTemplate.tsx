/**
 * Dynamic Page Template
 * 
 * Renders pages from the CMS based on URL slug.
 */

import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { usePage } from '@/hooks/usePages';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { PortableText } from '@/components/cms/PortableText';
import { CMSImage } from '@/components/cms/CMSImage';

export default function PageTemplate() {
  const { slug } = useParams<{ slug: string }>();
  const { page, isLoading, error } = usePage(slug || '');
  const { settings } = useSiteSettings();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-4xl font-bold mb-4">Page Not Found</h1>
        <p className="text-slate-600 mb-8">
          The page you're looking for doesn't exist.
        </p>
        <Link
          to="/"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Go Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="font-bold text-xl">
            {settings.siteName}
          </Link>
          <nav>
            <Link to="/" className="text-slate-600 hover:text-slate-900">
              Home
            </Link>
          </nav>
        </div>
      </header>

      {/* Page Hero */}
      {page.featuredImage && (
        <div className="relative h-64 md:h-96 overflow-hidden">
          <CMSImage
            image={page.featuredImage}
            width={1920}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-8">
            <div className="container mx-auto">
              <h1 className="text-4xl md:text-5xl font-bold text-white">
                {page.title}
              </h1>
            </div>
          </div>
        </div>
      )}

      {/* Page Content */}
      <main className="py-12">
        <div className="container mx-auto px-4">
          <article className="max-w-3xl mx-auto">
            {!page.featuredImage && (
              <h1 className="text-4xl md:text-5xl font-bold mb-8">
                {page.title}
              </h1>
            )}
            
            {page.description && (
              <p className="text-xl text-slate-600 mb-8 leading-relaxed">
                {page.description}
              </p>
            )}
            
            {page.content && (
              <div className="prose prose-lg max-w-none">
                <PortableText value={page.content} />
              </div>
            )}
          </article>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-100 py-8 mt-12">
        <div className="container mx-auto px-4 text-center text-slate-600">
          <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

