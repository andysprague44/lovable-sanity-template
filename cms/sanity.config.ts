/**
 * Sanity Studio Configuration
 * 
 * This configuration sets up Sanity Studio with dual datasets:
 * - Production: Live content seen by visitors
 * - Preview: Staging content for testing before publishing
 * 
 * Update the projectId to match your Sanity project.
 */

import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { schemaTypes } from './schemaTypes'

// Your Sanity project ID - update this!
const PROJECT_ID = 'your-project-id'

// Shared configuration for both workspaces
const sharedConfig = {
  plugins: [
    structureTool(),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
  },
}

export default defineConfig([
  {
    name: 'production',
    title: 'Production',
    projectId: PROJECT_ID,
    dataset: 'production',
    basePath: '/production',
    ...sharedConfig,
  },
  {
    name: 'preview',
    title: '[PREVIEW] Staging',
    projectId: PROJECT_ID,
    dataset: 'preview',
    basePath: '/preview',
    ...sharedConfig,
  },
])

