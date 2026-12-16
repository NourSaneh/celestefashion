import {defineField, defineType} from 'sanity'

export const collection = defineType({
  name: 'collection',
  title: 'Collection',
  type: 'document',
  fields: [
    defineField({name: 'title', title: 'Name', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'slug',
      title: 'Web address',
      description: 'Used in the link, e.g. celeste.ae/carretto. Click "Generate".',
      type: 'slug',
      options: {source: 'title', maxLength: 40},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'subtitle',
      title: 'Italian subtitle',
      description: 'Short line under the name, e.g. "Sicilian cart prints".',
      type: 'string',
    }),
    defineField({name: 'description', title: 'Description', type: 'text', rows: 3}),
    defineField({
      name: 'swatch',
      title: 'Fabric swatch',
      description: 'A square close-up of the print (no faces or logos). Shown as a pinned fabric sample on the homepage.',
      type: 'image',
      options: {hotspot: true},
      validation: (r) => r.required(),
    }),
    defineField({name: 'order', title: 'Position on the homepage', description: '1 = first.', type: 'number', initialValue: 1}),
  ],
  orderings: [{title: 'Homepage order', name: 'order', by: [{field: 'order', direction: 'asc'}]}],
  preview: {select: {title: 'title', subtitle: 'subtitle', media: 'swatch'}},
})
