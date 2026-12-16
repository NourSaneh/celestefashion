/**
 * Imports the starter catalogue (collections, products, photos) into your Sanity project.
 *
 *   1. Fill in .env.local (project id, dataset, SANITY_API_WRITE_TOKEN)
 *   2. npm run seed
 *
 * Safe to run again: it only ADDS collections and products that aren't in the dashboard yet,
 * so prices, descriptions and photos you edited there are kept.
 * To reset everything back to the starter catalogue instead: npm run seed -- --overwrite
 */
import {createClient} from '@sanity/client'
import {createReadStream, readFileSync} from 'node:fs'
import {basename, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const {
  NEXT_PUBLIC_SANITY_PROJECT_ID: projectId,
  NEXT_PUBLIC_SANITY_DATASET: dataset = 'production',
  SANITY_API_WRITE_TOKEN: token,
} = process.env
if (!projectId || !token) {
  console.error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_WRITE_TOKEN in .env.local')
  process.exit(1)
}
const client = createClient({projectId, dataset, token, apiVersion: '2025-10-01', useCdn: false, maxRetries: 5, timeout: 120000})
const data = JSON.parse(readFileSync(new URL('../seed/catalogue.json', import.meta.url)))
// the homepage headings and short texts, so they appear (and can be edited) in the dashboard
const texts = JSON.parse(readFileSync(new URL('../lib/data/default-text.json', import.meta.url)))
// fileURLToPath gives a correct path on Windows too (URL.pathname would give /C:/…)
const imgDir = fileURLToPath(new URL('../public/seed/', import.meta.url))

const overwrite = process.argv.includes('--overwrite')
const existing = new Set(overwrite ? [] : await client.fetch(`*[_type in ["settings", "collection", "product"]]._id`))
const has = (id) => existing.has(id) || existing.has(`drafts.${id}`)
// Save in small batches, so a dropped connection doesn't lose the work done so far:
// running the script again picks up where it stopped.
let tx = client.transaction()
let pending = 0
const save = async (doc) => {
  overwrite ? tx.createOrReplace(doc) : tx.createIfNotExists(doc)
  if (++pending >= 10) await flush()
}
const flush = async () => {
  if (!pending) return
  await retry(() => tx.commit(), 'saving')
  tx = client.transaction()
  pending = 0
  process.stdout.write('|')
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function retry(fn, what, tries = 6) {
  for (let i = 1; ; i++) {
    try {
      return await fn()
    } catch (e) {
      if (i >= tries || (e.statusCode && e.statusCode < 500 && e.statusCode !== 429)) throw e
      process.stdout.write(`\n  connection problem while ${what} (${e.cause?.code ?? e.code ?? e.message}), retrying in ${i * 3}s…\n`)
      await sleep(i * 3000)
    }
  }
}
let added = 0
const uploaded = new Map()
async function image(file) {
  if (!uploaded.has(file)) {
    // a fresh stream per attempt; Sanity recognises identical photos, so a retry never makes duplicates
    const asset = await retry(
      () => client.assets.upload('image', createReadStream(join(imgDir, file)), {filename: basename(file)}),
      `uploading ${file}`,
    )
    uploaded.set(file, asset._id)
    process.stdout.write('.')
  }
  return {_type: 'image', asset: {_type: 'reference', _ref: uploaded.get(file)}}
}
const key = () => Math.random().toString(36).slice(2, 10)

console.log('Uploading photos')
const {windows, faq: faqItems = [], heroLooks: heroItems = [], ...settings} = data.settings
// list items in Sanity need a unique _key
const faq = faqItems.map((q, i) => ({_type: 'qa', _key: `faq${i}`, ...q}))
const win = async (k) => ({_type: 'object', text: windows[k].text, image: await image(windows[k].image)})
if (!has('siteSettings'))
  await save({
    _id: 'siteSettings',
    _type: 'settings',
    ...texts,
    ...settings,
    faq,
    windows: {women: await win('women'), men: await win('men'), kids: await win('kids'), accessories: await win('accessories')},
  })

for (const c of data.collections) {
  if (has(`collection-${c.slug}`)) continue
  added++
  await save({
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
  const _id = `product-${p.code.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  if (has(_id)) continue
  added++
  await save({
    _id,
    _type: 'product',
    name: p.name,
    slug: {_type: 'slug', current: p.slug},
    code: p.code,
    collection: {_type: 'reference', _ref: `collection-${p.collection}`},
    audience: p.audience,
    ...(p.kidsFor ? {kidsFor: p.kidsFor} : {}),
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
// Fill in newer fields on documents imported by an earlier run, only where they are still empty
let filled = 0
if (!overwrite) {
  for (const p of data.products) {
    const _id = `product-${p.code.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
    if (p.kidsFor && existing.has(_id)) {
      tx.patch(_id, (x) => x.setIfMissing({kidsFor: p.kidsFor}))
      filled++
    }
  }
  // FAQ: filled only when the list is empty (an emptied list still counts as "there", so count the items)
  const faqNow = existing.has('siteSettings') ? await client.fetch(`count(*[_id == "siteSettings"][0].faq)`).catch(() => 0) : 1
  if (faq.length && !faqNow) {
    tx.patch('siteSettings', (x) => x.set({faq}))
    filled++
  }
  if (existing.has('siteSettings')) {
    // only the texts still empty in the dashboard; anything already typed there is kept
    const current = await client.fetch(`*[_id == "siteSettings"][0]{${Object.keys(texts).join(', ')}}`)
    const missing = Object.fromEntries(Object.entries(texts).filter(([k]) => !current?.[k]))
    if (Object.keys(missing).length) {
      tx.patch('siteSettings', (x) => x.setIfMissing(missing))
      filled++
    }
  }
  const acc = data.settings.windows.accessories
  if (acc && existing.has('siteSettings')) {
    const now = await client.fetch(`*[_id == "siteSettings"][0].windows.accessories.image.asset._ref`)
    if (!now) {
      const img = await image(acc.image)
      tx.patch('siteSettings', (x) =>
        x.setIfMissing({windows: {}}).set({'windows.accessories': {_type: 'object', text: acc.text, image: img}}),
      )
      filled++
    }
  }
  pending += filled
}
// Homepage hero photos: added after the products (they point to them), and only while the list is still empty
const productId = (slug) => {
  const p = data.products.find((x) => x.slug === slug)
  return p && `product-${p.code.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
}
const heroNow = await client.fetch(`count(*[_id == "siteSettings"][0].heroLooks)`).catch(() => 0)
if (heroItems.length && (overwrite || !heroNow)) {
  const heroLooks = []
  for (const [i, l] of heroItems.entries()) {
    const id = productId(l.slug)
    if (!id) continue
    heroLooks.push({
      _type: 'look',
      _key: `hero${i}`,
      product: {_type: 'reference', _ref: id},
      ...(l.photo ? {photo: await image(l.photo)} : {}),
    })
  }
  if (heroLooks.length) {
    tx.patch('siteSettings', (x) => x.set({heroLooks}))
    pending++
    filled++
  }
}
if (added === 0 && filled === 0 && uploaded.size === 0) {
  console.log('Nothing new to add: everything in the catalogue is already in your dashboard.')
  process.exit(0)
}
await flush()
console.log(
  `\nDone: ${overwrite ? 'replaced' : 'added'} ${added} collections/products, updated ${filled}, uploaded ${uploaded.size} photos.`,
)
