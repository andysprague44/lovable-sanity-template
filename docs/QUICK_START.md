# Quick Start Guide

Get up and running in 5 minutes.

## Prerequisites

- Node.js 18+
- npm or yarn
- A Sanity account ([sign up free](https://sanity.io/signup))
- A Vercel account (for deployment)

## Step 1: Create Your Project

```bash
# Clone the template
npx degit your-agency/lovable-sanity-starter my-website
cd my-website

# Run the setup wizard
npm run setup
```

The setup wizard will ask for:
- **Project name**: Your website name (e.g., "acme-corp")
- **Sanity Project ID**: Get this from [sanity.io/manage](https://sanity.io/manage)
- **Storage key prefix**: Used for local storage (defaults to project name)

## Step 2: Set Up Sanity

### Create Sanity Project

1. Go to [sanity.io/manage](https://sanity.io/manage)
2. Click "Create new project"
3. Name it (e.g., "My Website CMS")
4. Copy the **Project ID**

### Create Datasets

In your Sanity project dashboard:

1. Go to **Datasets**
2. Create dataset: `production`
3. Create dataset: `preview`

### Generate API Token

1. Go to **API** → **Tokens**
2. Click "Add API Token"
3. Name: "Website API"
4. Permissions: **Editor**
5. Copy the token

### Update Configuration

Add your credentials to `.env`:

```env
VITE_SANITY_PROJECT_ID=your-project-id
SANITY_PROJECT_ID=your-project-id
SANITY_API_TOKEN=your-token
```

## Step 3: Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install CMS dependencies
npm install --prefix cms
```

## Step 4: Start Development

Open two terminal windows:

**Terminal 1 - Frontend:**
```bash
npm run dev
```
→ Opens at http://localhost:5173

**Terminal 2 - API:**
```bash
npm run dev:api
```
→ Runs API at http://localhost:3000

**Terminal 3 - Sanity Studio:**
```bash
npm run cms:dev
```
→ Opens at http://localhost:3333

## Step 5: Add Your First Content

1. Open Sanity Studio at http://localhost:3333/production
2. Click **Site Settings** in the sidebar
3. Fill in your site name and details
4. Click **Publish**

Your content is now live!

## Step 6: Deploy

### Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import your repository
4. Add environment variables:
   - `VITE_SANITY_PROJECT_ID`
   - `SANITY_PROJECT_ID`
   - `SANITY_API_TOKEN`
   - `VITE_SANITY_DATASET` = `production`
   - `SANITY_DATASET` = `production`
5. Deploy!

### Deploy Sanity Studio

```bash
npm run cms:deploy
```

This hosts your Studio at `your-project.sanity.studio`.

## What's Next?

- 📖 Read the [Developer Guide](./DEVELOPER_GUIDE.md) for full documentation
- 🎨 Customize schemas in `cms/schemaTypes/`
- 🔌 Add new API endpoints in `api/`
- 👥 Set up your client with the [Client Handbook](./CLIENT_HANDBOOK.md)

## Need Help?

- [Sanity Documentation](https://sanity.io/docs)
- [Lovable Documentation](https://lovable.dev/docs)
- [Vercel Documentation](https://vercel.com/docs)

