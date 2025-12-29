/**
 * Navigation Schema
 * 
 * Site navigation structure including:
 * - Main menu (header)
 * - Footer menu sections
 */

import { defineType, defineField, defineArrayMember } from 'sanity'
import { MenuIcon } from '@sanity/icons'

// Reusable link object
const linkField = {
  name: 'link',
  title: 'Link',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'url',
      title: 'URL',
      type: 'string',
      description: 'Internal path (e.g., /about) or external URL',
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'isExternal',
      title: 'External Link',
      type: 'boolean',
      description: 'Opens in new tab',
      initialValue: false,
    }),
  ],
}

export default defineType({
  name: 'navigation',
  title: 'Navigation',
  type: 'document',
  icon: MenuIcon,
  
  // Singleton
  __experimental_actions: ['update', 'publish'],
  
  fields: [
    defineField({
      name: 'mainMenu',
      title: 'Main Menu',
      type: 'array',
      description: 'Header navigation links',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'menuItem',
          title: 'Menu Item',
          fields: [
            defineField({
              name: 'label',
              title: 'Label',
              type: 'string',
              validation: Rule => Rule.required(),
            }),
            defineField({
              name: 'url',
              title: 'URL',
              type: 'string',
              description: 'Internal path (e.g., /about) or external URL',
              validation: Rule => Rule.required(),
            }),
            defineField({
              name: 'isExternal',
              title: 'External Link',
              type: 'boolean',
              initialValue: false,
            }),
            defineField({
              name: 'children',
              title: 'Dropdown Items',
              type: 'array',
              description: 'Optional dropdown menu items',
              of: [
                {
                  type: 'object',
                  fields: [
                    defineField({
                      name: 'label',
                      title: 'Label',
                      type: 'string',
                      validation: Rule => Rule.required(),
                    }),
                    defineField({
                      name: 'url',
                      title: 'URL',
                      type: 'string',
                      validation: Rule => Rule.required(),
                    }),
                    defineField({
                      name: 'isExternal',
                      title: 'External Link',
                      type: 'boolean',
                      initialValue: false,
                    }),
                  ],
                  preview: {
                    select: {
                      title: 'label',
                      subtitle: 'url',
                    },
                  },
                },
              ],
            }),
          ],
          preview: {
            select: {
              title: 'label',
              subtitle: 'url',
              children: 'children',
            },
            prepare({ title, subtitle, children }) {
              const childCount = children?.length || 0
              return {
                title,
                subtitle: childCount > 0 
                  ? `${subtitle} (${childCount} dropdown items)` 
                  : subtitle,
              }
            },
          },
        }),
      ],
    }),
    
    defineField({
      name: 'footerMenu',
      title: 'Footer Menu',
      type: 'array',
      description: 'Footer navigation sections',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'footerSection',
          title: 'Footer Section',
          fields: [
            defineField({
              name: 'title',
              title: 'Section Title',
              type: 'string',
              validation: Rule => Rule.required(),
            }),
            defineField({
              name: 'links',
              title: 'Links',
              type: 'array',
              of: [
                {
                  type: 'object',
                  fields: [
                    defineField({
                      name: 'label',
                      title: 'Label',
                      type: 'string',
                      validation: Rule => Rule.required(),
                    }),
                    defineField({
                      name: 'url',
                      title: 'URL',
                      type: 'string',
                      validation: Rule => Rule.required(),
                    }),
                    defineField({
                      name: 'isExternal',
                      title: 'External Link',
                      type: 'boolean',
                      initialValue: false,
                    }),
                  ],
                  preview: {
                    select: {
                      title: 'label',
                      subtitle: 'url',
                    },
                  },
                },
              ],
            }),
          ],
          preview: {
            select: {
              title: 'title',
              links: 'links',
            },
            prepare({ title, links }) {
              return {
                title,
                subtitle: `${links?.length || 0} links`,
              }
            },
          },
        }),
      ],
    }),
  ],
  
  preview: {
    prepare() {
      return {
        title: 'Navigation',
        subtitle: 'Site navigation menus',
      }
    },
  },
})

