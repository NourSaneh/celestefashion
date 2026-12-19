/**
 * Swap updated photos into the Sanity dashboard.
 *
 *   npm run photos:replace -- --dry     # preview: lists what would change, changes nothing
 *   npm run photos:replace              # replaces every photo listed in scripts/replace-photos.txt
 *   npm run photos:replace -- dc126.jpg # or just the photos you name
 *   npm run photos:replace -- --force   # also replace photos it can't find by name (see below)
 *
 * How it works: each photo the seed uploaded keeps its original file name in Sanity (e.g. "dc126.jpg").
 * For every name, the script finds that photo, uploads the new file from public/seed/ under the same name,
 * and points every product, setting or hero look that used the old photo at the new one.
 * Photos you already replaced by hand in the dashboard are no longer in use, so they are skipped.
 * With --force, a skipped photo is placed by product code and colour instead: the catalogue says which product,
 * colour and photo position each file belongs to, and that photo slot in the dashboard gets the new picture.
 * Old photos are not deleted (Sanity keeps them in Media; delete them there if you want).
 */
import {createClient} from '@sanity/client'
import {createReadStream, existsSync, readFileSync} from 'node:fs'
import {join} from 'node:path'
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
const imgDir = fileURLToPath(new URL('../public/seed/', import.meta.url))
// which product code, colour and photo position each seed file belongs to (for --force)
const catalogue = JSON.parse(readFileSync(new URL('../seed/catalogue.json', import.meta.url)))
const slotOf = new Map()
for (const p of catalogue.products)
  for (const c of p.colours) c.images.forEach((file, index) => slotOf.set(file, {code: p.code, colour: c.name, index}))

// --force: put the photo into its product/colour/position slot, found by product code and colour name
async function forceReplace(name, file) {
  const slot = slotOf.get(name)
  if (!slot) return (console.log(`✗ ${name}: not in the catalogue, can't tell which product it belongs to`), false)
  const docs = await client.fetch(
    `*[_type == "product" && upper(code) == upper($code)]{_id, name, colours[]{_key, name, images[]{_key}}}`,
    {code: slot.code},
  )
  if (!docs.length) return (console.log(`✗ ${name}: no product with code ${slot.code} in the dashboard`), false)
  const plans = []
  for (const d of docs) {
    const colours = d.colours || []
    const col = colours.find((c) => c.name?.toLowerCase() === slot.colour.toLowerCase()) || (colours.length === 1 ? colours[0] : null)
    if (!col) {
      console.log(`✗ ${name}: ${d.name} has no colour called "${slot.colour}"`)
      continue
    }
    const img = (col.images || [])[slot.index] || (col.images || [])[0]
    plans.push({d, col, img})
  }
  if (!plans.length) return false
  const where = plans.map(({d, col}) => `${d.name} (${col.name})`).join(', ')
  if (dry) return (console.log(`○ ${name}: --force would put it in ${where}`), true)
  const asset = await retry(() => client.assets.upload('image', createReadStream(file), {filename: name}), `uploading ${name}`)
  const ref = {_type: 'reference', _ref: asset._id}
  const tx = client.transaction()
  for (const {d, col, img} of plans) {
    if (img) tx.patch(d._id, (p) => p.set({[`colours[_key=="${col._key}"].images[_key=="${img._key}"].asset`]: ref}))
    else
      tx.patch(d._id, (p) =>
        p.set({[`colours[_key=="${col._key}"].images`]: [{_type: 'image', _key: Math.random().toString(36).slice(2, 10), asset: ref}]}),
      )
  }
  await retry(() => tx.commit(), `saving ${name}`)
  console.log(`✓ ${name}: forced into ${where}`)
  return true
}

const args = process.argv.slice(2)
const dry = args.includes('--dry')
const force = args.includes('--force')
const named = args.filter((a) => !a.startsWith('--'))
const names = named.length
  ? named
  : readFileSync(new URL('./replace-photos.txt', import.meta.url), 'utf8')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'))

async function retry(fn, what, tries = 5) {
  for (let i = 1; ; i++) {
    try {
      return await fn()
    } catch (e) {
      if (i >= tries) throw new Error(`${what} failed: ${e.message}`)
      await new Promise((r) => setTimeout(r, 1000 * 2 ** i))
    }
  }
}

// Replace every reference to an old asset id with the new one, anywhere in a document. Returns only the changed top-level fields.
function swapRefs(doc, from, to) {
  const walk = (v) => {
    if (Array.isArray(v)) {
      let changed = false
      const out = v.map((x) => {
        const [y, c] = walk(x)
        changed ||= c
        return y
      })
      return [out, changed]
    }
    if (v && typeof v === 'object') {
      if (typeof v._ref === 'string' && from.has(v._ref)) return [{...v, _ref: to}, true]
      let changed = false
      const out = {}
      for (const [k, x] of Object.entries(v)) {
        const [y, c] = walk(x)
        out[k] = y
        changed ||= c
      }
      return [out, changed]
    }
    return [v, false]
  }
  const fields = {}
  for (const [k, v] of Object.entries(doc)) {
    if (k.startsWith('_')) continue
    const [nv, c] = walk(v)
    if (c) fields[k] = nv
  }
  return fields
}

let replaced = 0
let skipped = 0
for (const name of names) {
  const file = join(imgDir, name)
  if (!existsSync(file)) {
    console.log(`✗ ${name}: no file in public/seed/`)
    skipped++
    continue
  }
  const oldIds = await client.fetch(`*[_type == "sanity.imageAsset" && originalFilename == $name]._id`, {name})
  const docs = oldIds.length ? await client.fetch(`*[references($ids)]`, {ids: oldIds}) : []
  if (!docs.length) {
    if (force) {
      if (await forceReplace(name, file)) replaced++
      else skipped++
      continue
    }
    console.log(`– ${name}: not used in the dashboard (already replaced by hand?) – skipped. Add --force to place it by product code.`)
    skipped++
    continue
  }
  const titles = docs.map((d) => d.name || d.title || d._id).join(', ')
  if (dry) {
    console.log(`○ ${name}: would update ${titles}`)
    continue
  }
  const asset = await retry(() => client.assets.upload('image', createReadStream(file), {filename: name}), `uploading ${name}`)
  const from = new Set(oldIds.filter((id) => id !== asset._id))
  if (!from.size) {
    console.log(`= ${name}: already up to date`)
    continue
  }
  const tx = client.transaction()
  for (const doc of docs) {
    const fields = swapRefs(doc, from, asset._id)
    if (Object.keys(fields).length) tx.patch(doc._id, (p) => p.set(fields))
  }
  await retry(() => tx.commit(), `saving ${name}`)
  console.log(`✓ ${name}: updated ${titles}`)
  replaced++
}

console.log(
  dry
    ? '\nPreview only – nothing was changed. Run without --dry to apply.'
    : `\nDone: ${replaced} photo(s) replaced, ${skipped} skipped. The site shows them within the hour (or right away once the publish webhook is set up).`,
)
