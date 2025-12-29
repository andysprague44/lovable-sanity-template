/**
 * Pages Data API Endpoint
 * 
 * Fetches page content from Sanity CMS.
 * Supports dataset switching and draft content in preview environments.
 * 
 * Query Parameters:
 * - dataset: Override the dataset (preview environments only)
 * - drafts: Set to 'false' to exclude draft content
 * - slug: Optional - fetch a specific page by slug
 * 
 * @example
 * GET /api/pages-data
 * GET /api/pages-data?slug=about
 * GET /api/pages-data?dataset=preview&drafts=true
 */

const { createAPIHandler } = require('./cms-utils');

// GROQ Queries
const ALL_PAGES_QUERY = `*[_type == "page"] | order(title asc) {
  _id,
  _type,
  title,
  "slug": slug.current,
  description,
  content,
  seo {
    metaTitle,
    metaDescription,
    ogImage
  },
  _createdAt,
  _updatedAt
}`;

const SINGLE_PAGE_QUERY = `*[_type == "page" && slug.current == $slug][0] {
  _id,
  _type,
  title,
  "slug": slug.current,
  description,
  content,
  seo {
    metaTitle,
    metaDescription,
    ogImage
  },
  _createdAt,
  _updatedAt
}`;

module.exports = createAPIHandler(async (client, req) => {
  const { slug } = req.query;
  
  if (slug) {
    // Fetch single page by slug
    const page = await client.fetch(SINGLE_PAGE_QUERY, { slug });
    return { page };
  }
  
  // Fetch all pages
  const pages = await client.fetch(ALL_PAGES_QUERY);
  return { pages };
});

