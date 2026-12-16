import {defineArrayMember, defineField, defineType} from 'sanity'
// the lists of sections, types and sizes are shared with the website
import {ACCESSORY_TYPES, AUDIENCE_LABELS, KIDS_GROUPS, PRODUCT_TYPES, SIZE_PRESETS} from '../../lib/catalog'

export const product = defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  groups: [
    {name: 'main', title: 'Basics', default: true},
    {name: 'colours', title: 'Colours & photos'},
    {name: 'details', title: 'Details'},
  ],
  fields: [
    defineField({name: 'name', title: 'Name', type: 'string', group: 'main', validation: (r) => r.required()}),
    defineField({
      name: 'slug',
      title: 'Web address',
      description: 'Click "Generate".',
      type: 'slug',
      group: 'main',
      options: {source: 'name', maxLength: 60},
      validation: (r) => r.required(),
    }),
    defineField({name: 'code', title: 'Product code', description: 'Supplier / SKU code, e.g. EC563.', type: 'string', group: 'main'}),
    defineField({
      name: 'collection',
      title: 'Collection',
      type: 'reference',
      to: [{type: 'collection'}],
      group: 'main',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'audience',
      title: 'For',
      description: 'Who it is for. Tick more than one for unisex pieces (bags, caps, pareos). Leave empty for home items.',
      type: 'array',
      group: 'main',
      of: [defineArrayMember({type: 'string'})],
      options: {list: [...AUDIENCE_LABELS], layout: 'grid'},
      initialValue: ['Women'],
    }),
    defineField({
      name: 'kidsFor',
      title: 'Kids: girls or boys',
      description: 'Shows under Girls / Boys on the Kids page. Tick both for unisex kids pieces.',
      type: 'array',
      group: 'main',
      of: [defineArrayMember({type: 'string'})],
      options: {list: [...KIDS_GROUPS], layout: 'grid'},
      hidden: ({document}) => !(document?.audience as string[] | undefined)?.includes('Kids'),
    }),
    defineField({
      name: 'type',
      title: 'Type',
      description: `Used for the filter buttons. ${ACCESSORY_TYPES.join(', ')} appear on the Accessories page.`,
      type: 'string',
      group: 'main',
      options: {list: [...PRODUCT_TYPES], layout: 'dropdown'},
      initialValue: 'Dresses',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'price',
      title: 'Price',
      description: 'Leave empty to show "Price on request".',
      type: 'number',
      group: 'main',
      validation: (r) => r.min(0),
    }),
    defineField({
      name: 'salePrice',
      title: 'Sale price',
      description: 'Optional. When set, the normal price is shown crossed out.',
      type: 'number',
      group: 'main',
      validation: (r) =>
        r.min(0).custom((sale, ctx) => {
          const price = (ctx.document as {price?: number})?.price
          return sale == null || price == null || sale < price ? true : 'Sale price should be lower than the price'
        }),
    }),
    defineField({
      name: 'sizes',
      title: 'Sizes',
      description: `Type a size and press Enter. Common: ${SIZE_PRESETS.join(', ')}`,
      type: 'array',
      group: 'main',
      of: [defineArrayMember({type: 'string'})],
      options: {layout: 'tags'},
    }),
    defineField({name: 'soldOut', title: 'Sold out', type: 'boolean', group: 'main', initialValue: false}),
    defineField({
      name: 'featured',
      title: 'New / featured',
      description: 'Shows a "New" label.',
      type: 'boolean',
      group: 'main',
      initialValue: false,
    }),
    defineField({
      name: 'sortOrder',
      title: 'Position in collection',
      description: 'Lower numbers show first.',
      type: 'number',
      group: 'main',
    }),

    defineField({
      name: 'colours',
      title: 'Colours',
      description: 'Add one entry per colour, each with its own photos. The first colour is shown by default.',
      type: 'array',
      group: 'colours',
      validation: (r) => r.required().min(1),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'colour',
          fields: [
            defineField({name: 'name', title: 'Colour name', type: 'string', validation: (r) => r.required()}),
            defineField({
              name: 'hex',
              title: 'Swatch colour',
              description: 'Hex code for the little dot, e.g. #1fa3c9.',
              type: 'string',
              validation: (r) => r.regex(/^#([0-9a-fA-F]{3}){1,2}$/, {name: 'hex colour'}).required(),
            }),
            defineField({
              name: 'images',
              title: 'Photos',
              description: 'Drag to reorder. The first photo is the main one.',
              type: 'array',
              of: [defineArrayMember({type: 'image', options: {hotspot: true}})],
              options: {layout: 'grid'},
              validation: (r) => r.required().min(1),
            }),
          ],
          preview: {select: {title: 'name', subtitle: 'hex', media: 'images.0'}},
        }),
      ],
    }),

    defineField({name: 'description', title: 'Description', type: 'text', rows: 4, group: 'details'}),
    defineField({
      name: 'features',
      title: 'Highlights',
      description: 'Short bullet points, e.g. "Hand-finished tassels".',
      type: 'array',
      group: 'details',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({name: 'fabric', title: 'Fabric', description: 'e.g. 100% cotton', type: 'string', group: 'details'}),
    defineField({
      name: 'fit',
      title: 'Fit & sizing note',
      description: 'e.g. "Model wears S. Relaxed fit."',
      type: 'string',
      group: 'details',
    }),
    defineField({name: 'care', title: 'Care', type: 'text', rows: 2, group: 'details'}),
    defineField({name: 'madeIn', title: 'Made in', type: 'string', group: 'details', initialValue: 'Italy'}),
  ],
  orderings: [{title: 'Position', name: 'sort', by: [{field: 'sortOrder', direction: 'asc'}]}],
  preview: {
    select: {title: 'name', code: 'code', price: 'price', soldOut: 'soldOut', media: 'colours.0.images.0', collection: 'collection.title'},
    prepare: ({title, code, price, soldOut, media, collection}) => ({
      title,
      media,
      subtitle: [code, collection, price != null ? `AED ${price}` : 'No price', soldOut ? 'SOLD OUT' : ''].filter(Boolean).join(' · '),
    }),
  },
})
