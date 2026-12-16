import {defineArrayMember, defineField, defineType} from 'sanity'

export const settings = defineType({
  name: 'settings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({
      name: 'whatsapp',
      title: 'WhatsApp number',
      description: 'International format, digits only, e.g. 971501234567. Powers every "Ask on WhatsApp" button.',
      type: 'string',
      validation: (r) => r.regex(/^\d{8,15}$/, {name: 'digits only'}),
    }),
    defineField({name: 'currency', title: 'Currency', type: 'string', initialValue: 'AED'}),
    defineField({
      name: 'announcements',
      title: 'Announcement bar',
      description: 'Short messages that scroll across the top of every page.',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'windows',
      title: 'Women / Men / Kids / Accessories photos',
      description: 'The tall photo panels on the homepage (also used at the top of /women, /men, /kids and /accessories). Portrait photos on a plain background work best; use the hotspot to keep the face in view.',
      type: 'object',
      options: {collapsible: true},
      fields: [
        defineField({
          name: 'women',
          title: 'Women',
          type: 'object',
          fields: [
            defineField({name: 'image', title: 'Photo', type: 'image', options: {hotspot: true}}),
            defineField({name: 'text', title: 'Line under the name', type: 'string'}),
          ],
        }),
        defineField({
          name: 'men',
          title: 'Men',
          type: 'object',
          fields: [
            defineField({name: 'image', title: 'Photo', type: 'image', options: {hotspot: true}}),
            defineField({name: 'text', title: 'Line under the name', type: 'string'}),
          ],
        }),
        defineField({
          name: 'kids',
          title: 'Kids',
          type: 'object',
          fields: [
            defineField({name: 'image', title: 'Photo', type: 'image', options: {hotspot: true}}),
        defineField({
          name: 'accessories',
          title: 'Accessories',
          type: 'object',
          fields: [
            defineField({name: 'image', title: 'Photo', type: 'image', options: {hotspot: true}}),
            defineField({name: 'text', title: 'Line under the name', type: 'string'}),
          ],
        }),
            defineField({name: 'text', title: 'Line under the name', type: 'string'}),
          ],
        }),
      ],
    }),
    defineField({name: 'tagline', title: 'Intro line', type: 'string', initialValue: 'A summer escape awaits.'}),
    defineField({name: 'heroTitle', title: 'Homepage headline', type: 'string', initialValue: 'The art of Italian summer'}),
    defineField({name: 'heroText', title: 'Homepage intro text', type: 'text', rows: 2}),
    defineField({name: 'storyTitle', title: 'Story heading', type: 'string'}),
    defineField({name: 'storyText', title: 'Story text', type: 'text', rows: 5}),
    defineField({name: 'instagram', title: 'Instagram link', type: 'url'}),
    defineField({name: 'tiktok', title: 'TikTok link', type: 'url'}),
    defineField({name: 'footerNote', title: 'Footer line', type: 'string', initialValue: 'Italian resort wear · Delivered across the UAE'}),
  ],
  preview: {prepare: () => ({title: 'Site settings'})},
})
