# Developer Guide

Complete technical documentation for developers working with this template.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Project Structure](#project-structure)
3. [API Layer](#api-layer)
4. [Frontend Integration](#frontend-integration)
5. [Sanity CMS](#sanity-cms)
6. [Dataset Management](#dataset-management)
7. [Adding New Features](#adding-new-features)
8. [Deployment](#deployment)
9. [Troubleshooting](#troubleshooting)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT BROWSER                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                  React Frontend (Vite)                    │  │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────────────┐   │  │
│  │  │ Components │ │   Hooks    │ │  DatasetContext    │   │  │
│  │  └────────────┘ └────────────┘ └────────────────────┘   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                  │
│                              ▼                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Vercel Serverless API Layer                  │  │
│  │       (cms-utils.js → Dataset switching, Caching)        │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                  │
└──────────────────────────────│──────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                        SANITY CMS                               │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐           ┌──────────────────────────┐   │
│  │    Production    │           │        Preview           │   │
│  │     Dataset      │◄──sync───▶│        Dataset           │   │
│  └──────────────────┘           └──────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### Key Concepts

1. **Frontend**: React + Vite app that fetches data from the API
2. **API Layer**: Vercel serverless functions that proxy Sanity requests
3. **CMS**: Sanity with dual datasets (production/preview)
4. **Dataset Context**: React context for switching datasets in dev/preview

---

## Project Structure

```
├── api/                          # Vercel serverless functions
│   ├── cms-utils.js             # Core CMS utilities
│   │   ├── sanityClient         # Default Sanity client
│   │   ├── getSanityClientForRequest()  # Dynamic client
│   │   ├── createAPIHandler()   # Endpoint factory
│   │   └── Response helpers     # CORS, caching, errors
│   ├── pages-data.js            # Example: Pages endpoint
│   └── site-settings.js         # Example: Settings endpoint
│
├── cms/                          # Sanity Studio
│   ├── sanity.config.ts         # Dual workspace config
│   ├── sanity.cli.ts            # CLI configuration
│   └── schemaTypes/
│       ├── index.ts             # Schema registry
│       └── examples/            # Starter schemas
│           ├── siteSettings.ts
│           ├── navigation.ts
│           ├── page.ts
│           └── blockContent.ts
│
├── src/
│   ├── config/
│   │   └── api.ts               # API configuration
│   │
│   ├── contexts/
│   │   └── DatasetContext.tsx   # Dataset switching
│   │
│   ├── services/
│   │   ├── createApiService.ts  # Service factory
│   │   ├── pagesApiService.ts   # Pages API service
│   │   └── siteSettingsApiService.ts
│   │
│   ├── hooks/
│   │   ├── useCMSData.ts        # Generic CMS hook
│   │   ├── usePages.ts          # Pages hook
│   │   └── useSiteSettings.ts   # Settings hook
│   │
│   └── components/
│       ├── admin/
│       │   └── AdminPanel.tsx   # Dev tools panel
│       └── cms/
│           ├── PortableText.tsx # Rich text renderer
│           └── CMSImage.tsx     # Image component
│
├── scripts/
│   ├── setup.js                 # Setup wizard
│   └── copy-prod-to-preview.js  # Dataset sync
│
└── docs/                         # Documentation
```

---

## API Layer

### CMS Utilities (`api/cms-utils.js`)

The core module providing:

#### Sanity Client Factory

```javascript
// Default client (uses env vars)
const { sanityClient } = require('./cms-utils');

// Dynamic client based on request
const { getSanityClientForRequest } = require('./cms-utils');
const client = getSanityClientForRequest(req.query);
// Handles ?dataset=preview&drafts=true
```

#### API Handler Factory

```javascript
const { createAPIHandler } = require('./cms-utils');

module.exports = createAPIHandler(async (client, req, res) => {
  const data = await client.fetch(`*[_type == "page"]`);
  return data; // Automatically wrapped in { success: true, data }
});
```

#### Response Helpers

```javascript
// Success response with caching
createCMSDataResponse(res, data);

// Error response (no caching)
createErrorResponse(res, 500, 'Error message');

// Method validation with CORS
if (!validateMethod(req, res, 'GET')) return;
```

### Creating New Endpoints

1. Create `api/your-endpoint.js`:

```javascript
const { createAPIHandler } = require('./cms-utils');

const QUERY = `*[_type == "yourType"]{ _id, title }`;

module.exports = createAPIHandler(async (client) => {
  return await client.fetch(QUERY);
});
```

2. Access at `/api/your-endpoint`

---

## Frontend Integration

### DatasetContext

Provides dataset switching in development/preview:

```tsx
// App.tsx
import { DatasetProvider } from '@/contexts/DatasetContext';

function App() {
  return (
    <DatasetProvider storageKeyPrefix="mysite">
      <YourApp />
      <AdminPanel /> {/* Only visible in preview */}
    </DatasetProvider>
  );
}
```

```tsx
// In components
import { useDataset } from '@/contexts/DatasetContext';

function MyComponent() {
  const { dataset, setDataset, useDrafts, setUseDrafts } = useDataset();
  // ...
}
```

### API Services

Create typed services using the factory:

```typescript
// services/myApiService.ts
import { createApiService, createQueryFetcher } from './createApiService';

interface MyData {
  items: Array<{ _id: string; title: string }>;
}

// Simple service
export const getMyData = createApiService<MyData>('my-endpoint', { items: [] });

// React Query compatible
export const fetchMyData = createQueryFetcher<MyData>('my-endpoint');
```

### Custom Hooks

Use `useCMSData` for automatic dataset integration:

```typescript
// hooks/useMyData.ts
import { useCMSData } from './useCMSData';
import { fetchMyData, MyData } from '@/services/myApiService';

export function useMyData() {
  const result = useCMSData<MyData>(
    ['my-data'],
    fetchMyData,
    { items: [] }
  );
  
  return {
    items: result.data.items,
    isLoading: result.isLoading,
    error: result.error,
  };
}
```

---

## Sanity CMS

### Schema Structure

Schemas are defined in `cms/schemaTypes/`:

```typescript
// cms/schemaTypes/examples/mySchema.ts
import { defineType, defineField } from 'sanity';

export default defineType({
  name: 'myType',
  title: 'My Content Type',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: Rule => Rule.required(),
    }),
    // More fields...
  ],
});
```

Register in `cms/schemaTypes/index.ts`:

```typescript
import mySchema from './examples/mySchema';

export const schemaTypes = [
  // ... existing schemas
  mySchema,
];
```

### Dual Workspace Configuration

`cms/sanity.config.ts` defines two workspaces:

- `/production` - Live content
- `/preview` - Staging/testing

Both use the same schemas but different datasets.

---

## Dataset Management

### Switching Datasets

**In development**, use the Admin Panel (floating button, bottom-right):
- Toggle between production/preview
- Enable/disable draft content

**Programmatically**:

```typescript
const { setDataset, setUseDrafts } = useDataset();

// Switch to preview with drafts
setDataset('preview');
setUseDrafts(true);
```

### Syncing Datasets

Copy production to preview:

```bash
npm run sync:datasets
```

This runs `scripts/copy-prod-to-preview.js`.

---

## Adding New Features

### New Content Type Checklist

1. **Schema** (`cms/schemaTypes/examples/`)
   - Define fields, validation, preview

2. **Register** (`cms/schemaTypes/index.ts`)
   - Import and add to `schemaTypes` array

3. **API Endpoint** (`api/`)
   - Create with GROQ query

4. **Service** (`src/services/`)
   - TypeScript types and fetcher

5. **Hook** (`src/hooks/`)
   - React hook using `useCMSData`

6. **Component** (`src/components/`)
   - Display component

### Example: Adding Blog Posts

```typescript
// 1. cms/schemaTypes/examples/blogPost.ts
export default defineType({
  name: 'blogPost',
  title: 'Blog Post',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string' }),
    defineField({ name: 'slug', type: 'slug' }),
    defineField({ name: 'content', type: 'blockContent' }),
    defineField({ name: 'publishedAt', type: 'datetime' }),
  ],
});

// 2. api/blog-data.js
const { createAPIHandler } = require('./cms-utils');

module.exports = createAPIHandler(async (client) => {
  return await client.fetch(`
    *[_type == "blogPost"] | order(publishedAt desc) {
      _id, title, "slug": slug.current, publishedAt
    }
  `);
});

// 3. src/services/blogApiService.ts
export interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  publishedAt: string;
}

export const fetchBlogPosts = createQueryFetcher<{ posts: BlogPost[] }>('blog-data');

// 4. src/hooks/useBlogPosts.ts
export function useBlogPosts() {
  return useCMSData(['blog-posts'], fetchBlogPosts, { posts: [] });
}
```

---

## Deployment

### Vercel Configuration

Environment variables needed:

| Variable | Description |
|----------|-------------|
| `VITE_SANITY_PROJECT_ID` | Sanity project ID |
| `VITE_SANITY_DATASET` | Default: `production` |
| `SANITY_PROJECT_ID` | Same as above |
| `SANITY_DATASET` | Same as above |
| `SANITY_API_TOKEN` | API token with Editor permissions |

### Preview Deployments

Vercel preview deployments automatically:
- Enable draft content preview
- Allow dataset switching
- Show the Admin Panel

### Production

In production:
- Only published content is shown
- Dataset switching is disabled (security)
- Admin Panel is hidden

---

## Troubleshooting

### Content Not Updating

1. Check cache: Clear browser cache or hard refresh
2. Verify dataset: Make sure you're viewing the right dataset
3. Check publishing: Content must be published in Sanity

### API Errors

1. Check environment variables are set
2. Verify Sanity project ID and token
3. Check Vercel function logs

### Drafts Not Showing

1. Ensure `SANITY_API_TOKEN` is set
2. Verify token has read permissions
3. Toggle drafts on in Admin Panel

### CORS Issues

1. Check `vercel.json` headers
2. Verify API base URL in `.env`
3. Use relative URLs in development

---

## Best Practices

1. **Always test in preview first** - Use preview dataset before publishing
2. **Keep schemas backward compatible** - Avoid breaking changes
3. **Use TypeScript** - Type all API responses and services
4. **Cache appropriately** - Use stale-while-revalidate for CMS data
5. **Validate content** - Add Sanity validation rules

