#!/usr/bin/env node

/**
 * Copy Production to Preview Dataset
 * 
 * Copies all content from the production dataset to the preview dataset.
 * Useful for syncing preview with production before testing changes.
 * 
 * Usage:
 *   npm run sync:datasets
 *   node scripts/copy-prod-to-preview.js
 * 
 * Requirements:
 *   - SANITY_PROJECT_ID environment variable
 *   - SANITY_API_TOKEN with write access
 */

import { createClient } from '@sanity/client';
import 'dotenv/config';

// ===========================================
// Configuration
// ===========================================

const projectId = process.env.SANITY_PROJECT_ID || process.env.VITE_SANITY_PROJECT_ID;
const token = process.env.SANITY_API_TOKEN;
const sourceDataset = 'production';
const targetDataset = 'preview';

if (!projectId) {
  console.error('❌ SANITY_PROJECT_ID is required');
  process.exit(1);
}

if (!token) {
  console.error('❌ SANITY_API_TOKEN is required');
  process.exit(1);
}

// ===========================================
// Clients
// ===========================================

const sourceClient = createClient({
  projectId,
  dataset: sourceDataset,
  apiVersion: '2023-08-01',
  token,
  useCdn: false,
});

const targetClient = createClient({
  projectId,
  dataset: targetDataset,
  apiVersion: '2023-08-01',
  token,
  useCdn: false,
});

// ===========================================
// Copy Logic
// ===========================================

async function copyDataset() {
  console.log(`\n🔄 Copying ${sourceDataset} → ${targetDataset}\n`);
  
  try {
    // Fetch all documents from source
    console.log('📥 Fetching documents from production...');
    const documents = await sourceClient.fetch('*[!(_type match "system.*")]');
    console.log(`   Found ${documents.length} documents`);
    
    if (documents.length === 0) {
      console.log('ℹ️  No documents to copy');
      return;
    }
    
    // Delete existing documents in target
    console.log('\n🗑️  Clearing preview dataset...');
    const existingDocs = await targetClient.fetch('*[!(_type match "system.*")]._id');
    
    if (existingDocs.length > 0) {
      const transaction = targetClient.transaction();
      existingDocs.forEach((id) => {
        transaction.delete(id);
      });
      await transaction.commit();
      console.log(`   Deleted ${existingDocs.length} documents`);
    }
    
    // Copy documents to target
    console.log('\n📤 Copying to preview dataset...');
    const transaction = targetClient.transaction();
    
    documents.forEach((doc) => {
      // Remove revision to allow creation
      const { _rev, ...docWithoutRev } = doc;
      transaction.createOrReplace(docWithoutRev);
    });
    
    await transaction.commit();
    console.log(`   Copied ${documents.length} documents`);
    
    console.log('\n✅ Dataset sync complete!\n');
    
  } catch (error) {
    console.error('\n❌ Error copying dataset:', error.message);
    process.exit(1);
  }
}

// ===========================================
// Main
// ===========================================

copyDataset();

