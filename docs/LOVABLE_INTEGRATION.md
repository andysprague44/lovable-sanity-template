# Lovable Integration Guide

How to use this template with [Lovable](https://lovable.dev) for visual development and AI-assisted coding.

## Overview

This template is designed to work seamlessly with Lovable, providing:

- 🎨 Visual editing with Lovable's AI interface
- 📝 Content management through Sanity CMS
- 🔄 Dataset switching for development workflows
- 📱 Preview deployments for testing

## Setting Up in Lovable

### 1. Import Your Repository

1. Open Lovable at [lovable.dev](https://lovable.dev)
2. Click "Import from GitHub"
3. Select your repository
4. Wait for the import to complete

### 2. Configure Environment Variables

In Lovable's project settings, add:

```
VITE_SANITY_PROJECT_ID=your-project-id
VITE_SANITY_DATASET=production
SANITY_PROJECT_ID=your-project-id
SANITY_DATASET=production
SANITY_API_TOKEN=your-token
```

### 3. Start Developing

Lovable will automatically:
- Install dependencies
- Start the development server
- Enable the Admin Panel for dataset switching

## Development Workflow

### The Admin Panel

In Lovable's preview, you'll see a floating settings button (⚙️) in the bottom-right corner. This is the **Admin Panel**.

**Features:**
- **Dataset Switcher**: Toggle between `production` and `preview` datasets
- **Draft Toggle**: Show/hide unpublished content
- **Studio Link**: Quick access to Sanity Studio

### Content + Code Workflow

```
┌─────────────────────────────────────────────────────────────────┐
│                     DEVELOPMENT WORKFLOW                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   1. CONTENT CHANGES                    2. CODE CHANGES         │
│   ┌─────────────────────┐              ┌─────────────────────┐ │
│   │   Sanity Studio     │              │      Lovable        │ │
│   │   (Non-technical)   │              │   (Developers/AI)   │ │
│   └──────────┬──────────┘              └──────────┬──────────┘ │
│              │                                    │             │
│              ▼                                    ▼             │
│   ┌─────────────────────────────────────────────────────────┐  │
│   │              Preview Environment                         │  │
│   │    (Dataset: preview, Drafts: ON)                       │  │
│   └────────────────────────┬────────────────────────────────┘  │
│                            │                                    │
│                            ▼ Review & Approve                   │
│   ┌─────────────────────────────────────────────────────────┐  │
│   │              Production Environment                      │  │
│   │    (Dataset: production, Drafts: OFF)                   │  │
│   └─────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Recommended Workflow

#### For Content Testing

1. Open the Admin Panel
2. Switch to **Preview** dataset
3. Enable **Drafts**
4. Edit content in Sanity Studio
5. See changes immediately in Lovable

#### For Code Testing

1. Use Lovable's AI to make code changes
2. View changes in the preview
3. Test with both datasets
4. Commit when satisfied

#### Before Deploying

1. Switch to **Production** dataset
2. Disable **Drafts**
3. Verify the production experience
4. Deploy to Vercel

## Best Practices

### Content and Code Separation

| Change Type | Where to Make It |
|-------------|-----------------|
| Text, images, links | Sanity Studio |
| Layout, styling | Lovable |
| New features | Lovable |
| New content types | Both (schema + code) |

### Preview Testing Checklist

Before deploying, test with these configurations:

- [ ] Production + No Drafts (production experience)
- [ ] Production + Drafts (see scheduled content)
- [ ] Preview + Drafts (full staging test)

### Using Lovable's AI

When working with Lovable's AI, you can reference CMS content:

```
"Update the hero section to use the headline from CMS"
"Add a new section that displays blog posts from Sanity"
"Style the navigation based on the CMS navigation schema"
```

The AI understands the project structure and can:
- Create new API endpoints
- Build components that fetch CMS data
- Add new content types with schemas

## Troubleshooting

### Preview Not Updating

1. Check the Admin Panel is set to the right dataset
2. Toggle drafts off and on
3. Hard refresh the preview (Cmd/Ctrl + Shift + R)

### Admin Panel Not Showing

The Admin Panel only appears in preview/development environments. Check:
- You're viewing a preview deployment
- Not viewing the production site

### Sanity Data Not Loading

1. Verify environment variables in Lovable settings
2. Check the browser console for errors
3. Verify your Sanity token has read permissions

### CORS Errors

If you see CORS errors:
1. Check `vercel.json` has proper headers
2. Ensure API base URL matches your deployment

## Advanced: Custom Admin Panel

You can customize the Admin Panel for your clients:

```tsx
// In your app
import { AdminPanel } from '@/components/admin/AdminPanel';

function App() {
  return (
    <>
      <YourApp />
      <AdminPanel 
        datasets={['production', 'preview', 'staging']}
        studioUrl="https://your-project.sanity.studio"
      />
    </>
  );
}
```

## Handoff to Clients

When handing off to clients:

1. **Remove or hide the Admin Panel** in production
2. **Provide Sanity Studio access** (not Lovable)
3. **Train on the Client Handbook** documentation
4. **Set up proper user roles** in Sanity

Clients should use:
- ✅ Sanity Studio for content
- ❌ Lovable (development tool)
- ❌ Admin Panel (development tool)

