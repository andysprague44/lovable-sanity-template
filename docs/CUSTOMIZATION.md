# Customization Guide

How to extend and customize the template for your specific needs.

## Table of Contents

1. [Adding Content Types](#adding-content-types)
2. [Creating API Endpoints](#creating-api-endpoints)
3. [Building Components](#building-components)
4. [Styling](#styling)
5. [Advanced Customization](#advanced-customization)

---

## Adding Content Types

### Step 1: Create the Schema

Create a new file in `cms/schemaTypes/examples/`:

```typescript
// cms/schemaTypes/examples/testimonial.ts
import { defineType, defineField } from 'sanity';
import { UserIcon } from '@sanity/icons';

export default defineType({
  name: 'testimonial',
  title: 'Testimonials',
  type: 'document',
  icon: UserIcon,
  
  fields: [
    defineField({
      name: 'quote',
      title: 'Quote',
      type: 'text',
      rows: 3,
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'author',
      title: 'Author Name',
      type: 'string',
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'role',
      title: 'Role/Company',
      type: 'string',
    }),
    defineField({
      name: 'image',
      title: 'Photo',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'featured',
      title: 'Featured',
      type: 'boolean',
      description: 'Show on homepage',
      initialValue: false,
    }),
  ],
  
  preview: {
    select: {
      title: 'author',
      subtitle: 'role',
      media: 'image',
    },
  },
});
```

### Step 2: Register the Schema

Update `cms/schemaTypes/index.ts`:

```typescript
import testimonial from './examples/testimonial';

export const schemaTypes = [
  // ... existing schemas
  testimonial,
];
```

### Step 3: Restart Sanity Studio

```bash
npm run cms:dev
```

---

## Creating API Endpoints

### Step 1: Create the Endpoint

Create `api/testimonials-data.js`:

```javascript
const { createAPIHandler } = require('./cms-utils');

const TESTIMONIALS_QUERY = `*[_type == "testimonial"] | order(_createdAt desc) {
  _id,
  quote,
  author,
  role,
  image,
  featured
}`;

const FEATURED_QUERY = `*[_type == "testimonial" && featured == true] | order(_createdAt desc) {
  _id,
  quote,
  author,
  role,
  image
}`;

module.exports = createAPIHandler(async (client, req) => {
  const { featured } = req.query;
  
  const query = featured === 'true' ? FEATURED_QUERY : TESTIMONIALS_QUERY;
  const testimonials = await client.fetch(query);
  
  return { testimonials };
});
```

### Step 2: Create the Service

Create `src/services/testimonialsApiService.ts`:

```typescript
import { createApiService, createQueryFetcher } from './createApiService';

export interface Testimonial {
  _id: string;
  quote: string;
  author: string;
  role?: string;
  image?: any;
  featured?: boolean;
}

export interface TestimonialsData {
  testimonials: Testimonial[];
}

export const getTestimonials = createApiService<TestimonialsData>(
  'testimonials-data',
  { testimonials: [] }
);

export const fetchTestimonials = createQueryFetcher<TestimonialsData>('testimonials-data');
```

### Step 3: Create the Hook

Create `src/hooks/useTestimonials.ts`:

```typescript
import { useCMSData } from './useCMSData';
import { fetchTestimonials, TestimonialsData } from '@/services/testimonialsApiService';

export function useTestimonials(featuredOnly = false) {
  const result = useCMSData<TestimonialsData>(
    ['testimonials', featuredOnly ? 'featured' : 'all'],
    (options) => fetchTestimonials({ 
      ...options, 
      params: { featured: featuredOnly ? 'true' : undefined } 
    }),
    { testimonials: [] }
  );

  return {
    testimonials: result.data.testimonials,
    isLoading: result.isLoading,
    error: result.error,
  };
}
```

---

## Building Components

### Basic CMS Component

```tsx
// src/components/Testimonials.tsx
import { useTestimonials } from '@/hooks/useTestimonials';
import { CMSImage } from '@/components/cms/CMSImage';

export function Testimonials() {
  const { testimonials, isLoading } = useTestimonials();

  if (isLoading) {
    return <div className="animate-pulse">Loading...</div>;
  }

  return (
    <section className="py-16">
      <h2 className="text-3xl font-bold text-center mb-12">
        What Our Clients Say
      </h2>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {testimonials.map((t) => (
          <div key={t._id} className="bg-white rounded-lg shadow-lg p-6">
            <blockquote className="text-gray-700 italic mb-4">
              "{t.quote}"
            </blockquote>
            
            <div className="flex items-center gap-3">
              {t.image && (
                <CMSImage 
                  image={t.image} 
                  width={48} 
                  className="w-12 h-12 rounded-full object-cover" 
                />
              )}
              <div>
                <div className="font-semibold">{t.author}</div>
                {t.role && (
                  <div className="text-sm text-gray-500">{t.role}</div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
```

### Component with Rich Text

```tsx
import { PortableText } from '@/components/cms/PortableText';

export function Article({ content }) {
  return (
    <article className="prose lg:prose-xl max-w-none">
      <PortableText value={content} />
    </article>
  );
}
```

---

## Styling

### Tailwind Configuration

The template uses Tailwind CSS. Customize in `tailwind.config.ts`:

```typescript
export default {
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f9ff',
          500: '#0ea5e9',
          900: '#0c4a6e',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Cal Sans', 'Inter', 'sans-serif'],
      },
    },
  },
};
```

### Custom PortableText Styling

Override default styles:

```tsx
<PortableText 
  value={content}
  components={{
    block: {
      h2: ({ children }) => (
        <h2 className="text-brand-900 font-display text-4xl mb-6">
          {children}
        </h2>
      ),
    },
  }}
/>
```

---

## Advanced Customization

### Custom Admin Panel

Create a branded admin panel:

```tsx
// src/components/admin/CustomAdminPanel.tsx
import { AdminPanel } from './AdminPanel';

export function CustomAdminPanel() {
  return (
    <AdminPanel
      datasets={['production', 'preview', 'staging']}
      studioUrl="https://my-project.sanity.studio"
      className="font-sans"
    />
  );
}
```

### Environment-Based Features

```typescript
// src/config/features.ts
export const FEATURES = {
  blogEnabled: import.meta.env.VITE_ENABLE_BLOG === 'true',
  analyticsEnabled: !!import.meta.env.VITE_GA_MEASUREMENT_ID,
  previewMode: import.meta.env.MODE !== 'production',
};
```

### Custom GROQ Queries

For complex queries, use GROQ's full power:

```javascript
// api/complex-data.js
const QUERY = `{
  "featuredPosts": *[_type == "post" && featured == true][0...3] {
    _id,
    title,
    "slug": slug.current,
    "author": author->name,
    "category": category->title,
    mainImage
  },
  "recentPosts": *[_type == "post"] | order(publishedAt desc)[0...6] {
    _id,
    title,
    "slug": slug.current,
    publishedAt
  },
  "categories": *[_type == "category"] {
    _id,
    title,
    "count": count(*[_type == "post" && references(^._id)])
  }
}`;
```

### Adding Search

```typescript
// api/search.js
const { createAPIHandler } = require('./cms-utils');

module.exports = createAPIHandler(async (client, req) => {
  const { q } = req.query;
  
  if (!q || q.length < 2) {
    return { results: [] };
  }
  
  const results = await client.fetch(`
    *[_type in ["page", "post"] && (
      title match $query ||
      pt::text(content) match $query
    )][0...10] {
      _id,
      _type,
      title,
      "slug": slug.current
    }
  `, { query: `${q}*` });
  
  return { results };
});
```

---

## Common Patterns

### Singleton Documents

For documents that should only have one instance (like Site Settings):

```typescript
// Schema
{
  name: 'siteSettings',
  type: 'document',
  __experimental_actions: ['update', 'publish'], // Remove 'create' and 'delete'
}
```

### Ordered Lists

For manually ordered content:

```typescript
defineField({
  name: 'order',
  title: 'Display Order',
  type: 'number',
  initialValue: 0,
}),
```

```javascript
// Query
`*[_type == "item"] | order(order asc)`
```

### References

Link documents together:

```typescript
defineField({
  name: 'author',
  title: 'Author',
  type: 'reference',
  to: [{ type: 'person' }],
}),
```

```javascript
// Expand reference in query
`*[_type == "post"] {
  title,
  "authorName": author->name
}`
```

---

## Need More Help?

- [Sanity Schema Documentation](https://www.sanity.io/docs/schema-types)
- [GROQ Query Language](https://www.sanity.io/docs/groq)
- [React Query Documentation](https://tanstack.com/query/latest)

