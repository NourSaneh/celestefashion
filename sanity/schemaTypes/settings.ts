import {defineArrayMember, defineField, defineType} from 'sanity'
import {SECTIONS} from '../../lib/catalog'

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
      name: 'windows', // name kept from the first design, where these were shutter windows
      title: `${SECTIONS.map((x) => x.label).join(' / ')} photos`,
      description:
        'The tall photo panels on the homepage, also used at the top of each section page. Portrait photos on a plain background work best; use the hotspot to keep the face in view.',
      type: 'object',
      options: {collapsible: true},
      fields: SECTIONS.map(({slug, label}) =>
        defineField({
          name: slug,
          title: label,
          type: 'object',
          fields: [
            defineField({name: 'image', title: 'Photo', type: 'image', options: {hotspot: true}}),
            defineField({name: 'text', title: 'Line under the name', type: 'string'}),
          ],
        }),
      ),
    }),
    defineField({name: 'tagline', title: 'Intro line', type: 'string', initialValue: 'A summer escape awaits.'}),
    defineField({name: 'heroTitle', title: 'Homepage headline', type: 'string', initialValue: 'The art of Italian summer'}),
    defineField({name: 'heroText', title: 'Homepage intro text', type: 'text', rows: 2}),
    defineField({name: 'storyTitle', title: 'Story heading', type: 'string'}),
    defineField({name: 'storyText', title: 'Story text', type: 'text', rows: 5}),
    defineField({name: 'instagram', title: 'Instagram link', type: 'url'}),
    defineField({name: 'tiktok', title: 'TikTok link', type: 'url'}),
    defineField({
      name: 'faq',
      title: 'Questions & answers (FAQ)',
      description: 'Shown near the bottom of the homepage. Drag to reorder.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'qa',
          fields: [
            defineField({name: 'question', title: 'Question', type: 'string', validation: (r) => r.required()}),
            defineField({name: 'answer', title: 'Answer', type: 'text', rows: 4, validation: (r) => r.required()}),
          ],
          preview: {select: {title: 'question', subtitle: 'answer'}},
        }),
      ],
    }),
    defineField({name: 'footerNote', title: 'Footer line', type: 'string', initialValue: 'Italian resort wear · Delivered across the UAE'}),
  ],
  preview: {prepare: () => ({title: 'Site settings'})},
})
