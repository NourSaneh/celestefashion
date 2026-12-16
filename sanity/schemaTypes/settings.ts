import {defineArrayMember, defineField, defineType} from 'sanity'
import {SECTIONS} from '../../lib/catalog'

export const settings = defineType({
  name: 'settings',
  title: 'Site settings',
  type: 'document',
  fieldsets: [
    {
      name: 'texts',
      title: 'Homepage headings and short texts',
      description: 'Leave a field empty to use the original wording.',
      options: {collapsible: true, collapsed: false},
    },
  ],
  fields: [
    defineField({
      name: 'whatsapp',
      title: 'WhatsApp number',
      description: 'International format, digits only, e.g. 971501234567. Powers every "Ask on WhatsApp" button.',
      type: 'string',
      validation: (r) => r.regex(/^\d{8,15}$/, {name: 'digits only'}),
    }),
    defineField({
      name: 'whatsappGreeting',
      title: 'WhatsApp opening message',
      description: 'Typed in for the customer when they tap a WhatsApp button on the homepage.',
      type: 'string',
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
    defineField({name: 'heroEyebrow', title: 'Small line above the headline', type: 'string'}),
    defineField({name: 'heroTitle', title: 'Homepage headline', type: 'string', initialValue: 'The art of Italian summer'}),
    defineField({name: 'heroText', title: 'Homepage intro text', type: 'text', rows: 2}),
    defineField({
      name: 'heroLooks',
      title: 'Homepage photos (hero)',
      description:
        'The products shown in the swiping photos at the top of the homepage, in this order (computers show 3 at a time). Each uses the product’s first photo unless you add a different one. Leave empty to keep the built-in looks.',
      type: 'array',
      validation: (r) => r.max(8),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'look',
          fields: [
            defineField({
              name: 'product',
              title: 'Product',
              type: 'reference',
              to: [{type: 'product'}],
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'photo',
              title: 'Use a different photo (optional)',
              description: 'A tall photo works best. Leave empty to use the product’s first photo.',
              type: 'image',
              options: {hotspot: true},
            }),
          ],
          preview: {
            select: {title: 'product.name', media: 'photo', productMedia: 'product.colours.0.images.0'},
            prepare: ({title, media, productMedia}) => ({title: title ?? 'Pick a product', media: media ?? productMedia}),
          },
        }),
      ],
    }),
    defineField({name: 'shopTitle', title: '“Shop” heading', type: 'string', fieldset: 'texts'}),
    defineField({name: 'collectionsTitle', title: 'Collections heading', type: 'string', fieldset: 'texts'}),
    defineField({name: 'collectionsText', title: 'Collections text', type: 'text', rows: 2, fieldset: 'texts'}),
    defineField({name: 'newTitle', title: '“New this week” heading', type: 'string', fieldset: 'texts'}),
    defineField({name: 'faqTitle', title: 'FAQ heading', type: 'string', fieldset: 'texts'}),
    defineField({name: 'orderTitle', title: '“How to order” heading', type: 'string', fieldset: 'texts'}),
    defineField({name: 'orderText', title: '“How to order” text', type: 'text', rows: 3, fieldset: 'texts'}),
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
