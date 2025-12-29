/**
 * Schema Types Index
 * 
 * Export all schema types here.
 * Add new schemas as you create them.
 */

// Core schemas
import siteSettings from './examples/siteSettings'
import navigation from './examples/navigation'

// Content schemas
import page from './examples/page'
import blockContent from './examples/blockContent'

// Optional schemas (uncomment as needed)
// import blogPost from './examples/blogPost'
// import teamMember from './examples/teamMember'
// import testimonial from './examples/testimonial'

export const schemaTypes = [
  // Core (required)
  siteSettings,
  navigation,
  blockContent,
  
  // Content
  page,
  
  // Optional (uncomment as needed)
  // blogPost,
  // teamMember,
  // testimonial,
]

