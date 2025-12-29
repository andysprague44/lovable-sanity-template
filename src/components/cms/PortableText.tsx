/**
 * Portable Text Renderer
 * 
 * Renders Sanity's Portable Text format with customizable components.
 * 
 * @example
 * import { PortableText } from '@/components/cms/PortableText';
 * 
 * function ArticleContent({ content }) {
 *   return <PortableText value={content} />;
 * }
 */

import React from 'react';
import { PortableText as SanityPortableText, PortableTextComponents } from '@portabletext/react';
import { CMSImage } from './CMSImage';

// ===========================================
// Types
// ===========================================

export interface PortableTextProps {
  /** Portable Text blocks to render */
  value: unknown;
  /** Override default components */
  components?: Partial<PortableTextComponents>;
  /** Additional wrapper class name */
  className?: string;
}

// ===========================================
// Default Components
// ===========================================

const defaultComponents: PortableTextComponents = {
  // Block styles
  block: {
    h1: ({ children }) => (
      <h1 className="text-4xl font-bold mt-8 mb-4">{children}</h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-3xl font-bold mt-8 mb-4">{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-2xl font-semibold mt-6 mb-3">{children}</h3>
    ),
    h4: ({ children }) => (
      <h4 className="text-xl font-semibold mt-4 mb-2">{children}</h4>
    ),
    normal: ({ children }) => (
      <p className="mb-4 leading-relaxed">{children}</p>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-gray-300 pl-4 my-6 italic text-gray-700">
        {children}
      </blockquote>
    ),
  },
  
  // Marks (inline styles)
  marks: {
    strong: ({ children }) => (
      <strong className="font-bold">{children}</strong>
    ),
    em: ({ children }) => (
      <em className="italic">{children}</em>
    ),
    code: ({ children }) => (
      <code className="bg-gray-100 px-1 py-0.5 rounded text-sm font-mono">
        {children}
      </code>
    ),
    link: ({ value, children }) => {
      const href = value?.href || '#';
      const isExternal = href.startsWith('http');
      
      return (
        <a
          href={href}
          className="text-blue-600 hover:text-blue-800 underline"
          {...(isExternal && { target: '_blank', rel: 'noopener noreferrer' })}
        >
          {children}
        </a>
      );
    },
  },
  
  // Lists
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc list-inside mb-4 space-y-2">{children}</ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal list-inside mb-4 space-y-2">{children}</ol>
    ),
  },
  
  listItem: {
    bullet: ({ children }) => <li className="ml-4">{children}</li>,
    number: ({ children }) => <li className="ml-4">{children}</li>,
  },
  
  // Custom types
  types: {
    image: ({ value }) => {
      if (!value?.asset) return null;
      return (
        <figure className="my-8">
          <CMSImage
            image={value}
            className="w-full rounded-lg"
          />
          {value.caption && (
            <figcaption className="text-center text-sm text-gray-600 mt-2">
              {value.caption}
            </figcaption>
          )}
        </figure>
      );
    },
  },
};

// ===========================================
// Component
// ===========================================

export function PortableText({ value, components, className = '' }: PortableTextProps) {
  if (!value) return null;
  
  // Merge custom components with defaults
  const mergedComponents: PortableTextComponents = {
    ...defaultComponents,
    ...components,
    block: { ...defaultComponents.block, ...components?.block },
    marks: { ...defaultComponents.marks, ...components?.marks },
    list: { ...defaultComponents.list, ...components?.list },
    listItem: { ...defaultComponents.listItem, ...components?.listItem },
    types: { ...defaultComponents.types, ...components?.types },
  };

  return (
    <div className={`portable-text ${className}`}>
      <SanityPortableText 
        value={value as any} 
        components={mergedComponents} 
      />
    </div>
  );
}

export default PortableText;

