/**
 * Site Settings Schema
 * 
 * Global site configuration including:
 * - Site name and tagline
 * - Logo and favicon
 * - Default SEO settings
 * - Social links
 * - Contact information
 */

import { defineType, defineField } from 'sanity'
import { CogIcon } from '@sanity/icons'

export default defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  icon: CogIcon,
  
  // Singleton - only one document of this type
  __experimental_actions: ['update', 'publish'],
  
  groups: [
    { name: 'general', title: 'General', default: true },
    { name: 'seo', title: 'SEO' },
    { name: 'social', title: 'Social & Contact' },
  ],
  
  fields: [
    // General
    defineField({
      name: 'siteName',
      title: 'Site Name',
      type: 'string',
      group: 'general',
      validation: Rule => Rule.required(),
    }),
    
    defineField({
      name: 'tagline',
      title: 'Tagline',
      type: 'string',
      group: 'general',
      description: 'A short description of your site',
    }),
    
    defineField({
      name: 'logo',
      title: 'Logo',
      type: 'image',
      group: 'general',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
          description: 'Alternative text for accessibility',
        }),
      ],
    }),
    
    defineField({
      name: 'favicon',
      title: 'Favicon',
      type: 'image',
      group: 'general',
      description: 'Small icon shown in browser tabs (32x32 or 64x64)',
    }),
    
    // SEO
    defineField({
      name: 'seo',
      title: 'Default SEO',
      type: 'object',
      group: 'seo',
      fields: [
        defineField({
          name: 'defaultTitle',
          title: 'Default Title',
          type: 'string',
          description: 'Default page title',
        }),
        defineField({
          name: 'titleTemplate',
          title: 'Title Template',
          type: 'string',
          description: 'Template for page titles (use %s for page title). E.g., "%s | My Site"',
        }),
        defineField({
          name: 'defaultDescription',
          title: 'Default Description',
          type: 'text',
          rows: 3,
          description: 'Default meta description (150-160 characters recommended)',
        }),
        defineField({
          name: 'defaultImage',
          title: 'Default Social Image',
          type: 'image',
          description: 'Default image for social sharing (1200x630 recommended)',
        }),
      ],
    }),
    
    // Social & Contact
    defineField({
      name: 'socialLinks',
      title: 'Social Links',
      type: 'array',
      group: 'social',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'platform',
              title: 'Platform',
              type: 'string',
              options: {
                list: [
                  { title: 'Facebook', value: 'facebook' },
                  { title: 'Twitter/X', value: 'twitter' },
                  { title: 'Instagram', value: 'instagram' },
                  { title: 'LinkedIn', value: 'linkedin' },
                  { title: 'YouTube', value: 'youtube' },
                  { title: 'GitHub', value: 'github' },
                ],
              },
            }),
            defineField({
              name: 'url',
              title: 'URL',
              type: 'url',
            }),
          ],
          preview: {
            select: {
              title: 'platform',
              subtitle: 'url',
            },
          },
        },
      ],
    }),
    
    defineField({
      name: 'contactInfo',
      title: 'Contact Information',
      type: 'object',
      group: 'social',
      fields: [
        defineField({
          name: 'email',
          title: 'Email',
          type: 'string',
        }),
        defineField({
          name: 'phone',
          title: 'Phone',
          type: 'string',
        }),
        defineField({
          name: 'address',
          title: 'Address',
          type: 'text',
          rows: 3,
        }),
      ],
    }),
  ],
  
  preview: {
    select: {
      title: 'siteName',
      media: 'logo',
    },
    prepare({ title, media }) {
      return {
        title: title || 'Site Settings',
        subtitle: 'Global configuration',
        media,
      }
    },
  },
})

