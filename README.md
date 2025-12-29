# Lovable + Sanity CMS Starter Template

A production-ready template for building websites with [Lovable](https://lovable.dev) and [Sanity CMS](https://sanity.io). Perfect for agencies handing off sites to non-technical clients.

## ✨ Features

- **🎨 Lovable-Compatible** - Visual editing with Lovable's AI-powered interface
- **📝 Sanity CMS** - Powerful headless CMS with real-time collaboration
- **🔄 Dual Datasets** - Production and preview environments for safe content testing
- **📄 Draft Preview** - See unpublished content before going live
- **⚡ Vercel Serverless** - Fast, secure API layer
- **🎯 TypeScript** - Full type safety across the stack
- **🎪 React Query** - Efficient data fetching and caching

## 🚀 Quick Start

### 1. Create from Template

```bash
# Using GitHub template
gh repo create my-site --template your-agency/lovable-sanity-starter
cd my-site

# Or using degit
npx degit your-agency/lovable-sanity-starter my-site
cd my-site
```

### 2. Run Setup Wizard

```bash
npm run setup
```

The wizard will:
- Configure your project name
- Set up Sanity project ID
- Create environment files

### 3. Install Dependencies

```bash
npm install
npm install --prefix cms
```

### 4. Start Development

```bash
# Terminal 1: Start frontend
npm run dev

# Terminal 2: Start Sanity Studio
npm run cms:dev
```

> **Note:** The API endpoints work automatically when deployed to Vercel. For local API testing, use `npx vercel dev` instead.

## 📁 Project Structure

```
├── api/                    # Vercel serverless functions
│   ├── cms-utils.js       # Shared CMS utilities
│   ├── pages-data.js      # Pages API endpoint
│   └── site-settings.js   # Site settings endpoint
│
├── cms/                    # Sanity Studio
│   ├── sanity.config.ts   # Studio configuration
│   └── schemaTypes/       # Content schemas
│       └── examples/      # Starter schemas
│
├── src/
│   ├── components/
│   │   ├── admin/         # Admin panel for dataset switching
│   │   └── cms/           # CMS content components
│   ├── contexts/          # React contexts
│   ├── hooks/             # Custom hooks
│   ├── services/          # API services
│   └── config/            # Configuration
│
├── scripts/
│   ├── setup.js           # Project setup wizard
│   └── copy-prod-to-preview.js  # Dataset sync
│
└── docs/                   # Documentation
```

## 🔧 Configuration

### Environment Variables

Copy `env.example` to `.env` and configure:

```env
# Sanity CMS
VITE_SANITY_PROJECT_ID=your_project_id
VITE_SANITY_DATASET=production
SANITY_PROJECT_ID=your_project_id
SANITY_DATASET=production
SANITY_API_TOKEN=your_token
```

### Sanity Setup

1. Create a project at [sanity.io/manage](https://sanity.io/manage)
2. Create two datasets: `production` and `preview`
3. Generate an API token with Editor permissions
4. Update the project ID in `cms/sanity.config.ts`

## 📖 Documentation

| Document | Description |
|----------|-------------|
| [Quick Start](docs/QUICK_START.md) | 5-minute setup guide |
| [Developer Guide](docs/DEVELOPER_GUIDE.md) | Full technical documentation |
| [Client Handbook](docs/CLIENT_HANDBOOK.md) | Non-technical user guide |
| [Lovable Integration](docs/LOVABLE_INTEGRATION.md) | Lovable-specific workflow |
| [Customization](docs/CUSTOMIZATION.md) | Adding schemas and features |

## 🏗️ Development Workflow

### For Developers

1. Use the **Admin Panel** (bottom-right corner) to switch datasets
2. Toggle drafts on/off to see unpublished content
3. Test changes in preview before publishing

### For Clients (Post-Handoff)

1. Log into Sanity Studio
2. Edit content using the visual editor
3. Preview changes before publishing
4. Publish when ready to go live

## 📜 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start frontend (Vite) |
| `npm run dev:api` | Start frontend + API (Vercel dev) |
| `npm run build` | Build for production |
| `npm run setup` | Run interactive setup wizard |
| `npm run cms:dev` | Start Sanity Studio locally |
| `npm run cms:deploy` | Deploy Sanity Studio to sanity.studio |
| `npm run sync:datasets` | Copy production data to preview |

## 🚢 Deployment

### Vercel

1. Connect your repository to Vercel
2. Add environment variables in project settings
3. Deploy!

### Sanity Studio

```bash
npm run cms:deploy
```

## 📄 License

This project is licensed under the MIT License — free and open for personal or commercial use.
