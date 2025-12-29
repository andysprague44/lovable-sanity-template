/**
 * Lovable + Sanity CMS Utilities
 * 
 * Shared utilities for Vercel serverless functions that interact with Sanity CMS.
 * Handles dataset switching, draft content, CORS, and caching.
 */

const { createClient } = require('@sanity/client');

// ===========================================
// Configuration
// ===========================================

const config = {
  projectId: process.env.SANITY_PROJECT_ID || process.env.VITE_SANITY_PROJECT_ID || '',
  dataset: process.env.SANITY_DATASET || process.env.VITE_SANITY_DATASET || 'production',
  apiVersion: process.env.SANITY_API_VERSION || '2023-08-01',
  apiToken: process.env.SANITY_API_TOKEN,
};

// Detect preview/development environments
// Vercel sets VERCEL_ENV=development for `vercel dev`, VERCEL_ENV=preview for preview deployments
const isPreviewEnvironment = 
  process.env.VERCEL_ENV === 'preview' || 
  process.env.VERCEL_ENV === 'development' || 
  process.env.NODE_ENV === 'development';

// Cache configuration (seconds)
const CACHE_S_MAXAGE = parseInt(process.env.CACHE_S_MAXAGE || '900', 10);
const CACHE_STALE_WHILE_REVALIDATE = parseInt(process.env.CACHE_STALE_WHILE_REVALIDATE || '1800', 10);

// Log configuration for debugging
if (!config.projectId) {
  console.error('⚠️  SANITY_PROJECT_ID not found in environment variables');
}

console.log('🔧 Sanity Client Config:', {
  projectId: config.projectId ? `${config.projectId.substring(0, 4)}...` : 'MISSING',
  dataset: config.dataset,
  env: process.env.VERCEL_ENV || process.env.NODE_ENV || 'unknown',
  previewMode: isPreviewEnvironment,
  hasToken: !!config.apiToken
});

// ===========================================
// Sanity Client Setup
// ===========================================

/**
 * Default Sanity client instance
 * - In preview/dev: Uses API token to access drafts
 * - In production: Uses CDN without token for published content only
 */
const sanityClient = createClient({
  projectId: config.projectId,
  dataset: config.dataset,
  apiVersion: config.apiVersion,
  useCdn: !isPreviewEnvironment, // Use CDN in production for speed
  token: isPreviewEnvironment ? config.apiToken : undefined,
  perspective: isPreviewEnvironment ? 'drafts' : 'published',
});

/**
 * Create a Sanity client with a custom dataset
 * Security: Only allowed in preview/development environments
 * 
 * @param {string} customDataset - The dataset name to use
 * @param {boolean} useDrafts - Whether to use drafts perspective (default: true in preview mode)
 * @returns {object} Sanity client instance
 */
function createSanityClientWithDataset(customDataset, useDrafts = isPreviewEnvironment) {
  // Security: Only allow custom datasets in preview/dev environments
  if (!isPreviewEnvironment) {
    throw new Error('Custom dataset selection is only allowed in preview/development environments');
  }

  // Validate dataset name
  if (!customDataset || typeof customDataset !== 'string' || customDataset.trim().length === 0) {
    throw new Error('Invalid dataset name');
  }

  // Sanitize dataset name (alphanumeric and hyphens only)
  const sanitizedDataset = customDataset.trim().replace(/[^a-zA-Z0-9-]/g, '');
  if (sanitizedDataset !== customDataset.trim()) {
    throw new Error('Dataset name contains invalid characters');
  }

  return createClient({
    projectId: config.projectId,
    dataset: sanitizedDataset,
    apiVersion: config.apiVersion,
    useCdn: false, // Never use CDN for custom dataset requests
    token: config.apiToken,
    perspective: useDrafts ? 'drafts' : 'published',
  });
}

/**
 * Get the appropriate Sanity client based on request query parameters
 * Handles dataset and drafts query parameters from the frontend
 * 
 * @param {object} query - Request query object (req.query)
 * @returns {object} Sanity client instance
 */
function getSanityClientForRequest(query) {
  const requestedDatasetRaw = query?.dataset;
  const requestedDataset = typeof requestedDatasetRaw === 'string' ? requestedDatasetRaw.trim() : null;
  const useDrafts = query?.drafts !== 'false'; // Default to true, allow explicit false
  
  // If requesting the default dataset (or production), use the default client
  if (!requestedDataset || requestedDataset === 'production' || requestedDataset === config.dataset) {
    return sanityClient;
  }

  // Otherwise, create a custom client for the requested dataset
  return createSanityClientWithDataset(requestedDataset, useDrafts);
}

// ===========================================
// Response Helpers
// ===========================================

/**
 * Set CORS headers on response
 * @param {object} res - Response object
 */
function setCorsHeaders(res) {
  const allowedOrigin = process.env.NODE_ENV === 'development' 
    ? 'http://localhost:3000' 
    : '*';
  
  res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Max-Age', '86400');
}

/**
 * Set cache headers for CDN/edge caching
 * @param {object} res - Response object
 */
function setCacheHeaders(res) {
  res.setHeader(
    'Cache-Control', 
    `s-maxage=${CACHE_S_MAXAGE}, stale-while-revalidate=${CACHE_STALE_WHILE_REVALIDATE}`
  );
  res.setHeader('Content-Type', 'application/json');
}

/**
 * Create a successful CMS data response with caching
 * @param {object} res - Response object
 * @param {any} data - Data to return
 * @returns {object} Response
 */
function createCMSDataResponse(res, data) {
  setCorsHeaders(res);
  setCacheHeaders(res);
  return res.status(200).json({
    success: true,
    data,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Create an error response (no caching)
 * @param {object} res - Response object
 * @param {number} statusCode - HTTP status code
 * @param {string} error - Error message
 * @param {string} message - Optional detailed message
 * @returns {object} Response
 */
function createErrorResponse(res, statusCode, error, message) {
  setCorsHeaders(res);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Content-Type', 'application/json');
  return res.status(statusCode).json({
    success: false,
    error,
    ...(message && { message })
  });
}

/**
 * Validate HTTP method and handle CORS preflight
 * @param {object} req - Request object
 * @param {object} res - Response object
 * @param {string} allowedMethod - Allowed HTTP method (default: 'GET')
 * @returns {boolean} True if request should continue, false if handled
 */
function validateMethod(req, res, allowedMethod = 'GET') {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    setCorsHeaders(res);
    res.status(200).end();
    return false;
  }
  
  // Validate method
  if (req.method !== allowedMethod) {
    createErrorResponse(res, 405, 'Method not allowed');
    return false;
  }
  
  return true;
}

// ===========================================
// API Endpoint Factory
// ===========================================

/**
 * Create a standardized API endpoint handler
 * Handles CORS, method validation, error handling, and caching automatically
 * 
 * @param {Function} handler - Async function that receives (client, req, res) and returns data
 * @param {object} options - Optional configuration
 * @returns {Function} Vercel serverless function handler
 * 
 * @example
 * // api/pages-data.js
 * const { createAPIHandler } = require('./cms-utils');
 * 
 * const QUERY = `*[_type == "page"]{ _id, title, slug }`;
 * 
 * module.exports = createAPIHandler(async (client) => {
 *   return await client.fetch(QUERY);
 * });
 */
function createAPIHandler(handler, options = {}) {
  const { method = 'GET' } = options;
  
  return async function apiHandler(req, res) {
    // Handle CORS preflight and method validation
    if (!validateMethod(req, res, method)) return;

    try {
      // Get the appropriate Sanity client
      const client = getSanityClientForRequest(req.query);
      
      // Execute the handler
      const data = await handler(client, req, res);
      
      // Return success response
      return createCMSDataResponse(res, data);
      
    } catch (error) {
      console.error('API Error:', error);
      return createErrorResponse(
        res, 
        500, 
        'Internal server error',
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  };
}

// ===========================================
// Exports
// ===========================================

module.exports = {
  // Clients
  sanityClient,
  createSanityClientWithDataset,
  getSanityClientForRequest,
  
  // Response helpers
  setCorsHeaders,
  setCacheHeaders,
  createCMSDataResponse,
  createErrorResponse,
  validateMethod,
  
  // Factory
  createAPIHandler,
  
  // Configuration
  isPreviewEnvironment,
  defaultDataset: config.dataset,
  config,
};

