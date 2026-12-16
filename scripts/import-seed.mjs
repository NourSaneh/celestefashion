/**
 * One-time import of the starter catalogue (5 collections, 120 products, 161 photos)
 * into your Sanity project. Safe to run again: it overwrites the same documents.
 *
 *   1. Fill in .env.local (project id, dataset, SANITY_API_WRITE_TOKEN)
 *   2. npm run seed
 */
import {createClient} from '@sanity/client'
import {createReadStream, readFileSync} from 'node:fs'
import {basename, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const {NEXT_PUBLIC_SANITY_PROJECT_ID: projectId, NEXT_PUBLIC_SANITY_DATASET: dataset = 'production', SANITY_API_WRITE_TOKEN: token} = process.env
if (!projectId || !token) {
  console.error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_WRITE_TOKEN in .env.local')
  process.exit(1)
}
const client = createClient({projectId, dataset, token, apiVersion: '2025-10-01', useCdn: false})
const data = JSON.parse(readFileSync(new URL('../seed/catalogue.json', import.meta.url)))
// fileURLToPath gives a correct path on Windows too (URL.pathname would give /C:/…)
const imgDir = fileURLToPath(new URL('../public/seed/', import.meta.url))

const uploaded = new Map()
async function image(file) {
  if (!uploaded.has(file)) {
    const asset = await client.assets.upload('image', createReadStream(join(imgDir, file)), {filename: basename(file)})
    uploaded.set(file, asset._id)
    process.stdout.write('.')
  }
  return {_type: 'image', asset: {_type: 'reference', _ref: uploaded.get(file)}}
}
const key = () => Math.random().toString(36).slice(2, 10)

console.log('Uploading photos')
const tx = client.transaction()
const {windows, ...settings} = data.settings
const win = async (k) => ({_type: 'object', text: windows[k].text, image: await image(windows[k].image)})
tx.createOrReplace({_id: 'siteSettings', _type: 'settings', ...settings, windows: {women: await win('women'), men: await win('men'), kids: await win('kids')}})

for (const c of data.collections) {
  tx.createOrReplace({
    _id: `collection-${c.slug}`,
    _type: 'collection',
    title: c.title,
    slug: {_type: 'slug', current: c.slug},
    subtitle: c.subtitle,
    description: c.description,
    swatch: await image(c.swatch),
    order: c.order,
  })
}
for (const p of data.products) {
  tx.createOrReplace({
    _id: `product-${p.code.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    _type: 'product',
    name: p.name,
    slug: {_type: 'slug', current: p.slug},
    code: p.code,
    collection: {_type: 'reference', _ref: `collection-${p.collection}`},
    audience: p.audience,
    type: p.type,
    ...(p.price != null ? {price: p.price} : {}),
    sizes: p.sizes,
    sortOrder: p.sortOrder,
    madeIn: p.madeIn,
    soldOut: false,
    featured: Boolean(p.featured),
    colours: await Promise.all(
      p.colours.map(async (col) => ({
        _key: key(),
        _type: 'colour',
        name: col.name,
        hex: col.hex,
        images: await Promise.all(col.images.map(async (f) => ({_key: key(), ...(await image(f))}))),
      })),
    ),
  })
}
await tx.commit()
console.log(`\nDone: ${data.collections.length} collections, ${data.products.length} products, ${uploaded.size} photos.`)
