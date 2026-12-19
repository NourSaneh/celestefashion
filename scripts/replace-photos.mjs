/**
 * Swap updated photos into the Sanity dashboard.
 *
 *   npm run photos:replace -- --dry     # preview: lists what would change, changes nothing
 *   npm run photos:replace              # replaces every photo listed in scripts/replace-photos.txt
 *   npm run photos:replace -- dc126.jpg # or just the photos you name
 *
 * How it works: each photo the seed uploaded keeps its original file name in Sanity (e.g. "dc126.jpg").
 * For every name, the script finds that photo, uploads the new file from public/seed/ under the same name,
 * and points every product, setting or hero look that used the old photo at the new one.
 * Photos you already replaced by hand in the dashboard are no longer in use, so they are skipped.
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

const args = process.argv.slice(2)
const dry = args.includes('--dry')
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
    console.log(`– ${name}: not used in the dashboard (already replaced by hand?) – skipped`)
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
