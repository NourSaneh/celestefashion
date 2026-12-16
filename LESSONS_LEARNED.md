# Lessons Learned

A personal engineering knowledge base, started on **Celeste** (a product showcase site: Next.js 16 App Router, Tailwind 4, Sanity CMS, deployed on Vercel, orders taken on WhatsApp).

Each entry records a real problem, why it happened, and the rule that prevents it next time. The rules are written to apply to **any** web project, not just this one.

**Status labels**

| Label         | Meaning                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------- |
| **Confirmed** | It actually happened during development and is backed by a bug, a failed build or a commit. |
| **Potential** | Found in code review. It has not caused a failure yet, but it is a risk or a weakness.      |
| **Open**      | Still unresolved in this codebase. The fix is described but not yet applied.                |

**How to keep this file useful**

- Add an entry the same day a bug, failed deploy or wasted afternoon happens, while the details are fresh.
- Write the _Future prevention_ line as a rule you could paste into a checklist.
- When an **Open** item is fixed, change its label and add the date to the update log at the bottom.

---

## Contents

0. [The 15 rules (summary)](#0-the-15-rules-summary)
1. [Frontend](#1-frontend)
2. [Backend, data and CMS](#2-backend-data-and-cms)
3. [Architecture](#3-architecture)
4. [Performance](#4-performance)
5. [Security](#5-security)
6. [Code quality and tooling](#6-code-quality-and-tooling)
7. [Development workflow and working with AI agents](#7-development-workflow-and-working-with-ai-agents)
8. [Patterns that worked (keep doing these)](#8-patterns-that-worked-keep-doing-these)
9. [Open items in this project](#9-open-items-in-this-project)
10. [Update log](#10-update-log)

---

## 0. The 15 rules (summary)

1. **Validate external data at the boundary.** Map CMS/API responses into your own types in one place, and drop or repair bad records there. Never let raw responses reach components. (2.2)
2. **Test queries against the real service, not a local re-implementation.** A lenient local parser broke a production build. (2.1)
3. **Decide the single source of truth for every piece of content on day one**: the CMS or the code, never both. (2.5, 3.1)
4. **Ship cache invalidation together with caching.** If pages are cached, editors need on-demand refresh from the start, or they will report "my change didn't work". (2.6)
5. **Authenticate webhooks with signatures and compare secrets in constant time.** Never put secrets in URLs, and never paste them into chats or tickets. (5.1, 5.2)
6. **Set up lint, typecheck, tests and CI before the first feature.** Adding them later never happens. (6.1)
7. **Use branches and preview deployments.** Do not push every change straight to production. (3.4)
8. **Mock up visual changes before coding them.** Compare options as pictures, decide, then build once. (7.1)
9. **Give the "above the fold" a budget.** On a 360×780 phone and a 1280×720 laptop, the first product must be visible without scrolling. (1.5)
10. **Never swap a visible image before the new one has decoded.** (1.3)
11. **Reserve space for variable-length content**, such as titles, prices and badges, so grids stay aligned. (1.4)
12. **Performance CSS such as `content-visibility` needs a visual check**: it can break layout silently. (1.1)
13. **Verify against the build you just made.** Use a fresh port and check for a string that only exists in the new version. (7.4)
14. **Don't keep large binary assets in Git.** Store them in the CMS or object storage. (3.3)
15. **Write instructions to AI agents as specs**: what, where, on which screen sizes, and what must not change. Ambiguous one-liners produce guesses. (7.2)

---

## 1. Frontend

### 1.1 A rendering optimisation made product cards overlap

- **Status:** Confirmed (fixed in `5c568c9`)
- **Mistake:** `content-visibility: auto` was added to product cards to speed up rendering. Cards then rendered on top of each other.
- **Where:** product grid (`components/catalog/ProductCard.tsx` and the grid CSS).
- **Why:** `content-visibility: auto` skips layout for off-screen elements and treats their size as `contain-intrinsic-size`. Without an accurate intrinsic size, the grid computed row heights from a placeholder value.
- **Impact:** overlapping cards on real screens, reported by the user from a screenshot.
- **Correct approach:** use it only on large, independent page sections, with a realistic intrinsic size. Never use it on items inside a grid whose height depends on content.
  ```css
  /* OK: a whole below-the-fold section */
  .story-section {
    content-visibility: auto;
    contain-intrinsic-size: auto 600px;
  }
  /* Not on grid items whose height varies */
  ```
- **Future prevention:** treat any CSS "performance" property (`content-visibility`, `contain`, `will-change`) as a layout change. Check it with an automated overlap check (below) at 3 widths before shipping.
  ```js
  // Playwright: fail if any two cards' boxes intersect
  const boxes = await page.$$eval('article', (els) => els.map((e) => e.getBoundingClientRect().toJSON()))
  const overlap = boxes.some((a, i) =>
    boxes.slice(i + 1).some((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom),
  )
  expect(overlap).toBe(false)
  ```

### 1.2 Horizontal swipe rows snapped flush against the screen edge

- **Status:** Confirmed (fixed in `e34fa4f`)
- **Mistake:** a `scroll-snap` row snapped its first and last cards flush against the screen edge, ignoring the page margin.
- **Where:** "New arrivals" swipe row on phones (`styles/collections.css`).
- **Why:** `scroll-snap-align: start` aligns to the scroll container's edge unless `scroll-padding` tells it where the content area starts. The trailing padding of an overflow container is also not reliably included in the scroll width.
- **Impact:** the layout looked broken ("the page starts like this instead of having padding on the left").
- **Correct approach:**
  ```css
  .strip {
    scroll-snap-type: x mandatory;
    padding-inline: 1rem;
    scroll-padding-inline: 1rem; /* snap respects the margin */
  }
  .strip::after {
    content: '';
    flex: 0 0 1px;
  } /* keeps the end margin scrollable */
  ```
- **Future prevention:** every horizontal scroller gets `scroll-padding-inline` equal to its side padding, plus an end spacer. Check the first and last item at a 360px width.

### 1.3 Switching product colour flashed an empty placeholder

- **Status:** Confirmed (fixed in `a6af120`)
- **Mistake:** changing the colour swatch replaced the `<img src>` immediately. The browser cleared the old picture and showed the background colour until the new photo downloaded.
- **Where:** product cards and product page (`components/catalog/ProductCard.tsx`, `ProductView.tsx`).
- **Why:** the page swapped `src` before the new image existed in memory.
- **Impact:** a visible flicker on every colour change, and a cheap-feeling interaction.
- **Correct approach:** preload and `decode()` the next image, swap only once it is ready, and warm likely next images on hover or focus.
  ```ts
  const cache = new Map<string, Promise<void>>()
  export function loadImage(src: string) {
    let p = cache.get(src)
    if (!p) {
      const el = new Image()
      el.src = src
      p = el.decode().catch(() => {}) // never block the swap forever
      cache.set(src, p)
    }
    return p
  }
  // in the component: keep showing the old src until loadImage(next) resolves (with a timeout fallback)
  ```
- **Future prevention:** any UI that replaces one image with another, such as galleries, swatches or carousels, uses a "keep old until new is decoded" hook.

### 1.4 Product grid rows misaligned because titles had different lengths

- **Status:** Confirmed (fixed in `b4719ef`)
- **Mistake:** one-line and two-line product names pushed the price and colour dots to different heights in the same row.
- **Where:** `ProductCard.tsx`.
- **Correct approach:** reserve the space and clamp.
  ```tsx
  <h3 title={p.name} className="line-clamp-2 min-h-[2.5em] leading-[1.25]">
    {p.name}
  </h3>
  ```
- **Future prevention:** for every variable-length field in a repeated card (title, price, badges, ratings), decide its maximum lines and reserve that height. Test with the longest real value in the data.

### 1.5 Page headers ate the whole first screen, over and over

- **Status:** Confirmed. Fixed separately for the section pages, collection pages (phone and computer), the hero and the section header.
- **Mistake:** big decorative headers (arched photos, a 280px fabric sample, a large title, filters stacked on two lines each) pushed the products below the fold. The user had to report it page by page.
- **Where:** `SectionPage`/`SectionBrowser`, `CollectionPage`, `Hero`.
- **Why:** each page was designed in isolation, with no shared rule for how much space the top may use.
- **Impact:** about 6 rounds of rework, and products hidden on first view on a site whose only job is to show products.
- **Correct approach:** define an above-the-fold budget, then design within it. The fix that worked on computers was a sticky side column for title and filters, so products start at the top. On phones: compact header, one-line filter rows, filters folded behind a button.
- **Future prevention:** add a check to the definition of done: _"At 360×780 and 1280×720, the first item of the page's main content is visible without scrolling."_ Automate it:
  ```js
  const top = await page.locator('article').first().boundingBox()
  expect(top.y).toBeLessThan(page.viewportSize().height * 0.75)
  ```

### 1.6 Text placed over busy photos was unreadable

- **Status:** Confirmed, twice: the original hero, and the overlaid-text attempt in the 3-photo hero.
- **Mistake:** a headline was laid over colourful printed fabric or a busy town photo. A gradient overlay didn't rescue it.
- **Correct approach:** put text on a calm surface (a solid panel, a band under the image), or only over areas you control, such as an art-directed photo with negative space.
- **Future prevention:** before placing text on images, test it on the **worst** image in the set, the busiest and brightest, not the nicest one. If editors can change the photos, never rely on text-over-image.

### 1.7 Fixed-width columns let headings overflow into neighbouring content

- **Status:** Confirmed (Collections heading spilled over the fabric samples)
- **Correct approach:** use `minmax(0, 1fr)` for grid tracks that contain text, `clamp()` for headline sizes, and `overflow-wrap: anywhere` for user-editable headings.
- **Future prevention:** CMS-editable text must be tested with a long value. Assume editors will type a 40-character heading.

### 1.8 "Looks AI-generated / templated"

- **Status:** Confirmed (user feedback; reworked in `c7b4783`)
- **Mistake:** many stock effects stacked together: word-by-word reveals, Ken Burns zoom, particles, tilted cards, italic sub-lines under every heading, a generic palette and generic copy.
- **Correct approach:** one signature moment (here, the window intro), a palette taken from the brand's own assets (sampled from the logo), plain functional headings and specific copy.
- **Future prevention:** count the effects. If more than one thing on a page animates for decoration, remove some. Derive colours and type from the brand's logo or packaging, not from a template.

### 1.9 Responsive variants handled by duplicating markup

- **Status:** Potential
- **Mistake:** the collection page renders its title block twice, a compact header for phones (`lg:hidden`) and a side column for computers (`hidden lg:block`), so there are **two `<h1>`s in the HTML**. Only one is visible at a time.
- **Why it matters:** search engines and some assistive tools read the HTML, not the CSS, so they see duplicate headings and duplicated text. Every content change also has to be made in two places.
- **Correct approach:** prefer one DOM with layout changing by CSS (grid areas). If two structures are truly needed, give only one the heading semantics.
  ```tsx
  <h1 className="lg:hidden">{title}</h1>
  <p role="presentation" aria-hidden className="hidden lg:block text-[42px]">{title}</p>
  ```
- **Future prevention:** when tempted to duplicate a block for another breakpoint, first try `grid-template-areas`.

### 1.10 Components growing configuration flags

- **Status:** Potential
- **Where:** `FilterRows` (`edge`, `bleed`, `side`), `ProductGrid` (`aside`, `asideEnd`), `ProductList` (`bare`), with long ternary class strings.
- **Why it matters:** each flag doubles the combinations to test. Class strings built with ternaries are hard to read and easy to break.
- **Correct approach:** once a component has more than about 2 layout flags, split it into named variants (`<FilterRows.Inline/>`, `<FilterRows.Sidebar/>`), or use a variant helper such as `cva`, so each variant is listed in one place.

---

## 2. Backend, data and CMS

### 2.1 A query accepted locally broke the production build

- **Status:** Confirmed (fixed in `73fd3d5`)
- **Mistake:** a GROQ query using `order(type == "Hats" desc)` passed the local `groq-js` parser but was rejected by the live Sanity API. The Vercel build failed.
- **Why:** the local tool is a different implementation of the query language. Passing locally proved nothing about the real API.
- **Impact:** a failed production deployment, plus an email from Vercel.
- **Correct approach:** rewrite the query with portable constructs (`coalesce`), and make optional queries unable to fail the build.
  ```ts
  const photo = await fetchQuery(q.accessoriesPhotoQuery, {acc}).catch(() => null) // optional data never fails a page
  ```
- **Future prevention:** run every query against the real service, using a dev dataset or a small CI script that executes all exported queries, before merging. Separate **required** data (a failure should fail loudly) from **decorative** data (a failure should fall back).

### 2.2 Components trusted the CMS to always return complete records

- **Status:** Confirmed (found in review; fixed with `lib/data/map.ts` in `b4719ef`)
- **Mistake:** a product whose collection was deleted, or which had no photos, would crash the page (`p.collection.title` of `null`). A missing photo produced `<img src="">`, which makes some browsers request the page again.
- **Where:** `lib/data/sanity.ts` passed raw query results straight to components.
- **Why:** a CMS lets editors save incomplete documents, delete referenced items, and leave fields empty. TypeScript types describe what you **hope** arrives, not what does arrive.
- **Correct approach:** one mapping layer that turns `unknown` into your own types and drops records that can't be shown.
  ```ts
  export function toProduct(raw: unknown): Product | null {
    const r = raw as Record<string, any>
    const name = str(r?.name), slug = str(r?.slug)
    const collection = toCollection(r?.collection)
    const colours = toColours(r?.colours).filter((c) => c.images.length > 0)
    if (!name || !slug || !collection || colours.length === 0) return null // can't be shown: skip it
    return {name, slug, collection, colours, ...}
  }
  ```
  Back it with schema validation in the CMS (`validation: r => r.required()`), and with an error page (`error.tsx`) as the last safety net.
- **Future prevention:** every external data source gets a `map.ts` or validator (zod/valibot) at the boundary. Test it with broken fixtures: null references, empty arrays, wrong types.

### 2.3 Bulk import failed on a home connection

- **Status:** Confirmed (fixed in `b57408e`)
- **Mistake:** the seed script uploaded about 230 images and 160 documents in one go. On the user's PC it died with `ECONNRESET`.
- **Correct approach:** batch the writes, retry with backoff, and make the script idempotent so rerunning it is safe.
  ```js
  async function withRetry(fn, tries = 5) {
    for (let i = 1; ; i++) {
      try {
        return await fn()
      } catch (e) {
        if (i >= tries) throw e
        await new Promise((r) => setTimeout(r, 500 * 2 ** i))
      }
    }
  }
  ```
- **Future prevention:** every script that talks to a network service is batched, retried and idempotent ("only create what's missing"). Assume it runs on a bad connection.

### 2.4 File paths broke on Windows

- **Status:** Confirmed (fixed; the error was `ENOENT … C:\C:\…`)
- **Mistake:** the import script built a filesystem path from `new URL(...).pathname`. On Windows that gives `/C:/…`, which became `C:\C:\…`.
- **Correct approach:**
  ```js
  import {fileURLToPath} from 'node:url'
  const imgDir = fileURLToPath(new URL('../public/seed/', import.meta.url)) // correct on every OS
  ```
- **Future prevention:** never use `URL.pathname` as a file path. Use `fileURLToPath` and `path.join`. If the user is on Windows, test scripts there, or in CI on `windows-latest`.

### 2.5 Seeding code defaults into the CMS froze old wording

- **Status:** Confirmed
- **Mistake:** the seed copied the site's default texts ("New this week") into the CMS. When the code default later changed to "New arrivals", the live site kept showing the old text, because the CMS value wins over the code default.
- **Why:** after seeding there were two copies of the same text, and the code copy was dead without anyone knowing.
- **Impact:** the user reported "New this week is still there" after a deploy that "changed" it.
- **Correct approach:** pick one owner per field.
  - **CMS-owned:** seed the value once, then **delete the code default**, or keep it only as an emergency fallback that is clearly documented. Change wording in the CMS, or through a migration script.
  - **Code-owned:** don't expose the field in the CMS at all.
- **Future prevention:** "Seed = migration." Treat any copy of data into the CMS as a one-way migration. Write down who owns each field, and change content through the owner only.

### 2.6 Caching shipped without on-demand invalidation

- **Status:** Confirmed (still **Open** until the webhook is configured)
- **Mistake:** pages were cached for 1 hour (ISR) to stay inside the CMS free tier. The on-demand refresh webhook was built but never set up, so editors published changes that didn't appear.
- **Impact:** "I edited it but it still shows" support questions, and confusion about whether the CMS works.
- **Correct approach:** caching and invalidation are one feature. Set up the webhook in the same task that adds `revalidate`, and test it end to end (publish, then check the page changes within seconds).
- **Future prevention:** any task that adds a cache must answer "how does it get invalidated, and who triggers it?" before it is done. Explain the delay to non-technical users **before** they hit it.

### 2.7 "Missing" and "empty" were treated as the same

- **Status:** Confirmed (caught before release in a simulated run)
- **Mistake:** `setIfMissing({faq})` doesn't fill a field that exists as an empty array `[]`. An editor who removed every FAQ item would never get the defaults back.
- **Correct approach:** check emptiness explicitly (`count(faq) == 0`) when "empty" should mean "fill it".
- **Future prevention:** for every "fill if missing" rule, decide which of these counts as missing: `undefined`, `null`, `""`, `[]`. Write a test for each.

### 2.8 The error page and logs were added late

- **Status:** Confirmed (`error.tsx`, `global-error.tsx` and webhook logging added at the end)
- **Mistake:** for most of development, a runtime error showed the framework's default crash screen. The webhook route rejected requests silently, so "it didn't work" was impossible to diagnose from the logs.
- **Correct approach:** from the start, add a branded error boundary and a 404 page. Endpoints log **why** they refuse a request (without logging secrets).
  ```ts
  console.warn(secret ? '[revalidate] refused: wrong secret' : '[revalidate] refused: secret not configured')
  ```
- **Future prevention:** a project template includes the error page, the not-found page and structured logs for every endpoint.

---

## 3. Architecture

### 3.1 Content split between the code and the CMS

- **Status:** Confirmed
- **Mistake:** some homepage content lived in the CMS (headline, story), some in code (section headings, "How to order" text, hero photos, FAQ fallbacks). The user saw content on the site that didn't exist in the dashboard ("the website shows FAQ but it's not saved in the dashboard"), and looked for options that weren't there.
- **Correct approach:** list every piece of visible content at the start and decide its owner. For a client-managed site, **everything an editor might want to change lives in the CMS**. Code-owned content is limited to UI labels ("Shop this look", "Filters").
- **Future prevention:** keep a content inventory table (field, owner, fallback) in the README, and update it whenever a section is added.

### 3.2 Two content sources behind one interface

- **Status:** Potential
- **Where:** `lib/data/index.ts` picks `sanitySource` or `seedSource` (a JSON file) depending on configuration.
- **Benefit:** the site runs with no CMS credentials, which is useful for local development and first deploys.
- **Cost:** every feature must be implemented twice and kept in sync. The JSON already needed a workaround to stop CMS-only fields leaking into the sample mode.
- **Correct approach:** keep a fallback source only if you need it in production. Otherwise use fixtures in tests and a shared dev dataset in the CMS.
- **Future prevention:** every abstraction needs a written reason. If the reason expires, such as "until the CMS is set up", delete the second implementation.

### 3.3 52 MB of product photos committed to Git

- **Status:** Confirmed / **Open**
- **Where:** `public/seed/` holds 462 tracked files, and the same images are also uploaded to Sanity.
- **Why it matters:** every clone downloads them, history keeps every version forever, deploys upload them, and they're duplicated in the CMS.
- **Correct approach:** keep media in the CMS or object storage (S3, R2, Vercel Blob). The import script reads from a local folder that is not committed, or from a zip in a release. If assets must be versioned, use Git LFS.
- **Future prevention:** add size limits in CI (fail if a commit adds a file over 500 KB), and ignore `*.jpg`/`*.png` outside approved folders.

### 3.4 Every change went straight to production

- **Status:** Confirmed
- **Mistake:** 41 commits pushed directly to `main`, and each one deployed to the live site. There was a failed build, and a merge commit (`3facb48`) from two people pushing at once.
- **Correct approach:** use feature branches, check the change on the preview URL Vercel gives each branch, then merge. Protect `main` with required checks.
- **Future prevention:** from the first deploy, `main` = production and is protected. No direct pushes, even for "small" changes.

### 3.5 Framework version assumptions

- **Status:** Confirmed (avoided by reading the docs)
- **Note:** Next.js 16 changed APIs that older examples use. `revalidateTag(tag, profile)` now needs a second argument, and the error boundary receives `retry` instead of `reset`. The project's `AGENTS.md` told agents to read the bundled docs in `node_modules/next/dist/docs/` first, which prevented broken code.
- **Future prevention:** for any framework newer than your (or your AI's) knowledge, read the version's own docs before writing code. Pin major versions, and read the upgrade guide before bumping.

---

## 4. Performance

### 4.1 Pages shipped far more data than they displayed

- **Status:** Confirmed (fixed in `14b7894` / `74205e9`)
- **Mistake:** list pages fetched full product documents, with all descriptions, sizes and every photo of every colour, to draw cards that show one photo. The Women page HTML was **601 KB** (76 KB compressed).
- **Correct approach:** use query projections per use: a slim card shape for lists, the full shape only on the detail page.
  ```groq
  // card: only what the card renders
  *[_type=="product"]{name, "slug": slug.current, price, colours[]{name, hex, images[0...2]}}
  ```
- **Impact after the fix:** 326 KB (23 KB compressed); Lighthouse performance went from 68 to 89.
- **Future prevention:** measure the HTML or JSON size of each page type, and keep a budget (for example, under 100 KB compressed for a list page). Projections are written per component, never `*` / `...`.

### 4.2 Preloading images the user never sees

- **Status:** Confirmed (fixed)
- **Mistake:** the section header photo was preloaded with high priority, but it was hidden on phones, so mobile users downloaded it anyway.
- **Correct approach:** only preload what is visible at that breakpoint. Use `srcset`/`sizes`, and let lazy loading handle the rest.
- **Future prevention:** in DevTools, filter the network panel by "Img" at phone size and check that every image downloaded is actually on screen.

### 4.3 Unnecessary CMS requests for addresses that don't exist

- **Status:** Confirmed (fixed in `74205e9`)
- **Mistake:** bots and typos requesting `/p/anything` each triggered a CMS query.
- **Correct approach:** check against a cached list of valid slugs first, and answer 404 without a query.
- **Future prevention:** for any dynamic route, decide how unknown IDs are answered cheaply. This protects quota and cost on free tiers.

### 4.4 Rendering every product at once

- **Status:** Improvement made (list pages render 24 at a time)
- **Correct approach:** render in batches with an `IntersectionObserver` sentinel, so long lists don't cost a big first render.
- **Future prevention:** any list that can grow past about 50 items gets pagination or incremental rendering from the start.

---

## 5. Security

### 5.1 Webhook authenticated by a secret in the URL

- **Status:** Confirmed / **Open**
- **Where:** `app/api/revalidate/route.ts` checks `?secret=` with `!==`.
- **Why it's weak:**
  - URLs end up in logs: CDN logs, the provider's webhook delivery history, browser history.
  - `!==` can, in principle, leak information through timing.
  - A shared secret proves nothing about the request body.
- **Impact here:** low, since the endpoint can only trigger a cache refresh. On an endpoint that writes data, the same pattern would be serious.
- **Correct approach:** verify the provider's signature header, which covers the body, using the secret configured in the provider.
  ```ts
  import {parseBody} from 'next-sanity/webhook'
  export async function POST(req: NextRequest) {
    const {isValidSignature, body} = await parseBody(req, process.env.SANITY_REVALIDATE_SECRET)
    if (!isValidSignature) return new Response('Invalid signature', {status: 401})
    // ...
  }
  ```
  For hand-rolled checks, use `crypto.timingSafeEqual`.
- **Future prevention:** every incoming webhook verifies a signature. No secrets in query strings.

### 5.2 A secret was generated by the assistant and shown in the chat

- **Status:** Confirmed
- **Mistake:** the webhook secret was generated in the AI session and pasted into the conversation for the user to copy, so the secret now exists in the chat history.
- **Correct approach:** the owner generates secrets locally (`openssl rand -base64 32`) and pastes them directly into the hosting provider's secret store and the CMS. The AI only names the variable.
- **Future prevention:** secrets never pass through chats, tickets, commits or screenshots. If one does, rotate it. (**Action for this project:** generate a new `SANITY_REVALIDATE_SECRET` when setting up the webhook.)

### 5.3 Write tokens kept beyond their purpose

- **Status:** Potential (handled with advice)
- **Note:** `SANITY_API_WRITE_TOKEN` is only needed for `npm run seed`. A long-lived editor token on a developer's PC is a standing risk.
- **Correct approach:** give tokens the least privilege they need (an import-only token), store them in `.env.local` (git-ignored; only `.env.example` is committed, which was done correctly here), and delete or rotate them after one-off jobs.
- **Future prevention:** keep a list of every credential, where it lives, its scope and when it expires.

### 5.4 Dependency warnings: don't apply `npm audit fix --force` blindly

- **Status:** Confirmed decision
- **Note:** `npm audit` reported high-severity `js-yaml` issues inside the Sanity CLI tooling. The automatic fix would have **downgraded Sanity to an older major version**. The vulnerable code isn't part of the website that visitors load, so we decided to wait for an upstream release.
- **Future prevention:** for each audit finding, ask whether the vulnerable code runs in production and on what input. Then choose between upgrading, overriding the version, or accepting with a note. Never use `--force` without reading what it changes.

### 5.5 Security headers added late

- **Status:** Confirmed (added during the audit)
- **Correct approach:** start every project with the baseline headers in config:
  ```ts
  // next.config.ts
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        {key: 'X-Content-Type-Options', value: 'nosniff'},
        {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
        {key: 'X-Frame-Options', value: 'SAMEORIGIN'},
        {key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()'},
      ],
    },
  ]
  ```
  Add a Content-Security-Policy once the third-party origins are known.

### 5.6 Content rights

- **Status:** Confirmed risk (not code)
- **Note:** supplier photos carry another brand's watermark ("Antica Sartoria"), and two editorial images have unclear usage rights.
- **Future prevention:** before launch, list where every image came from and the licence or permission for it. Get clean files, without watermarks, from suppliers in writing.

---

## 6. Code quality and tooling

### 6.1 No linter, no tests, no CI

- **Status:** Confirmed / **Open**
- **Evidence:** `package.json` has `typecheck` and `format`, but no ESLint, no test runner and no `.github/workflows`. Yet the code contains **13 `eslint-disable` comments for a linter that isn't installed**.
- **Impact:** bugs that tests would catch (null references from the CMS, the build-breaking query) were found by the user or by failed production builds.
- **Correct approach (minimum):**
  ```yaml
  # .github/workflows/ci.yml
  on: [push, pull_request]
  jobs:
    check:
      runs-on: ubuntu-latest
      steps:
        - uses: actions/checkout@v4
        - uses: actions/setup-node@v4
          with: {node-version: 22, cache: npm}
        - run: npm ci
        - run: npm run typecheck && npm run lint && npm test && npm run build
  ```
  Start the tests with pure functions that touch external data, such as the mappers in `lib/data/map.ts`, using broken fixtures.
- **Future prevention:** these exist in the project template before the first feature. A disable comment for a tool that isn't running is a sign the tooling is missing.

### 6.2 Type escape hatches hide real types

- **Status:** Potential
- **Where:** `fetchQuery<T = any>` and 8 `any`s in the data layer.
- **Why it matters:** `any` turns off the checker exactly where the data is least trustworthy.
- **Correct approach:** default to `unknown`, then narrow with a validator, or generate types from the CMS schema (`sanity typegen`) so queries return real types.
- **Future prevention:** set the lint rule `@typescript-eslint/no-explicit-any` to error. Allow `any` only inside a mapper with a comment.

### 6.3 Editing code with regular expressions broke a CSS selector

- **Status:** Confirmed
- **Mistake:** a script removed CSS rules with find-and-replace and left `#openBtn, #skip, #skip,` behind. A stale `.next` build cache then hid the problem.
- **Correct approach:** use precise edits (exact-match replacements, or AST tools such as PostCSS or ts-morph for bulk changes), then run a clean build (`rm -rf .next`) and a visual check.
- **Future prevention:** after automated bulk edits, always run format, typecheck and a clean build. When behaviour is weird after edits, clear build caches first.

### 6.4 Editor errors that weren't real errors

- **Status:** Confirmed
- **Mistake:** VS Code showed red errors (JSX "IntrinsicElements", `client.fetch` "No overload matches") while the build passed. The editor was using its own bundled TypeScript, not the project's.
- **Correct approach:** commit `.vscode/settings.json` with `"typescript.tsdk": "node_modules/typescript/lib"`, and wrap untyped library calls in one typed helper.
- **Future prevention:** when the editor and the build disagree, the build is the truth. Check which TypeScript version the editor is using.

### 6.5 Hard-coded design values alongside a token system

- **Status:** Potential
- **Evidence:** a theme with named colours exists (`styles/theme.css`), but components still use raw hex such as `#eef0f2` (4 times), `#021a33` and `#04233a`, plus many one-off arbitrary values.
- **Correct approach:** add the missing token (`--color-placeholder`), then use it. Raw hex values only appear in the theme file.
- **Future prevention:** a lint rule or a pre-commit search that flags raw hex colours outside the theme file.

### 6.6 Commit messages that say nothing

- **Status:** Confirmed (`8a32e42 "."`, `55387a6 "."`)
- **Correct approach:** one line saying what changed and why, in the imperative ("Fix seed retry on ECONNRESET"). The history is the project's changelog and the first place to look when something breaks.

---

## 7. Development workflow and working with AI agents

### 7.1 Designing by trial-and-error in production

- **Status:** Confirmed
- **Evidence:** in one evening, the homepage hero went through about 8 versions, each one deployed:
  1. photo hero
  2. split hero
  3. single-photo carousel
  4. 3-photo carousel
  5. text overlaid on the photos
  6. text under the photos
  7. description removed
  8. buttons removed

  Other changes were reversed within minutes: a "See full collection" link added then removed, a sound removed then re-added, the description removed in code then restored.

- **Why it's costly:** every round meant a build, a deploy and a review, and decisions were made from production screenshots.
- **Correct approach:** explore visually first. Make 2–3 static mockups side by side (an image, Figma, or one HTML page with variants), choose, then implement once. Decide removals ("drop the sound?") with the person who owns the brand before deleting code.
- **Future prevention:** for any visible layout change, follow the order _mockup → decision → build → verify_. Keep removed features on a branch or behind a flag for a week instead of deleting them.

### 7.2 Ambiguous instructions produced wrong guesses

- **Status:** Confirmed
- **Examples:**
  - "text it will be the text" was read as "overlay the text on the photos"; the user meant "put the text under the photos".
  - "remove the description" was implemented in code; the user wanted to clear it in the dashboard.
  - "readd the sound of the wind": the original sound was sea waves plus a latch click.
- **Correct approach (for the person):** write requests as small specs:
  > _On computers only, show 3 hero photos side by side. Put the headline and buttons **under** the photos on the ivory background. Don't change phones._
- **Correct approach (for the agent):** when a request can be read two ways and the change is visible or hard to undo, ask one short question before building.
- **Future prevention:** include **where** (page, section), **which screens** (phone/computer), **what stays the same**, and **how it is controlled** (code or CMS).

### 7.3 Changing code when the CMS was the right place

- **Status:** Confirmed (reverted within minutes)
- **Mistake:** asked to remove the hero description, the agent hard-coded "never show it". The user wanted to control it from the dashboard.
- **Future prevention:** before changing code to hide or change content, check whether the content is CMS-owned. If it is, the answer is "clear this field" plus an explanation, not a code change.

### 7.4 Verifying against a stale build

- **Status:** Confirmed
- **Mistake:** a screenshot "verifying" a change showed the old page, because an earlier server process still held the port.
- **Correct approach:** stop old servers, use a fresh port, and confirm a string that only exists in the new version before trusting a screenshot.
  ```bash
  pkill -f "next start"; npm run build && (npx next start -p 3101 &) && sleep 6
  curl -s localhost:3101/ | grep -q "See full collection" || echo "STALE BUILD"
  ```
- **Future prevention:** every visual verification starts with a version marker check.

### 7.5 Unfinished hardening work

- **Status:** Confirmed / **Open**
- **Mistake:** a "senior code review" was started (mappers, error pages) but interrupted by design requests. Webhook signatures, ESLint, tests and CI were never done.
- **Correct approach:** keep a visible backlog (issues, or section 9 below). Finish or explicitly park reliability work, because it's the first thing to be forgotten when visible features compete with it.
- **Future prevention:** reserve the first and last part of each work session for reliability tasks. Never let "review" become "half-applied fixes".

### 7.6 Discovering environment limits late

- **Status:** Confirmed
- **Examples:**
  - The AI sandbox couldn't download images from photo sites, so it drew an illustration instead.
  - The Vercel connection could read deployments but couldn't create environment variables or clear caches, so the user had to do it.
  - The browser blocked pages served directly from the sandbox.
- **Correct approach:** at the start, list what the tools can and can't do (deploy, set secrets, reach external sites, write to the CMS), and plan the human steps for the rest.
- **Future prevention:** begin a new project with a "capabilities check" and write the manual steps into the README.

### 7.7 Local tools out of date with production

- **Status:** Confirmed
- **Mistake:** the user looked for new dashboard fields in a local Studio that hadn't been updated with `git pull`, so the options "didn't exist".
- **Correct approach:** after every pushed change that affects local tools (CMS schema, scripts), say "run `git pull` and restart". Show a version or commit hash in the admin UI.
- **Future prevention:** one documented command that syncs everything (`git pull && npm install && npm run dev`). Show the deployed commit in the footer of admin tools.

### 7.8 Explaining trade-offs before users meet them

- **Status:** Confirmed
- **Mistake:** the 1-hour cache was the right choice for speed and free-tier limits, but the user only learned about it when an edit "didn't work".
- **Future prevention:** when making a trade-off that changes what users experience (delays, limits, manual steps), explain it in plain words **when it's introduced**, and put it in the README's "How it works" section.

---

## 8. Patterns that worked (keep doing these)

- **A boundary mapper for external data** (`lib/data/map.ts`): bad CMS records are skipped instead of crashing pages.
- **One typed fetch helper** for all CMS queries: one place for caching options, tags and types.
- **Tag-based caching plus one revalidation endpoint**: simple to reason about and cheap on free tiers.
- **Slim card projections, full projections only on detail pages.**
- **Shared catalogue constants** (`lib/catalog.ts`): sections, types and sizes defined once and used by the CMS schema, filters and navigation.
- **Responsive images**: `srcset`/`sizes`, WebP, dominant-colour placeholders, a high-priority hint only on the main image.
- **Idempotent, retrying import script** that only fills what's missing, tested against a fake client before the user ran it.
- **Reading the framework's bundled docs** before using new APIs (`AGENTS.md`).
- **Automated visual checks with Playwright** at phone, tablet and computer widths, plus overlap checks and Lighthouse runs.
- **Accessibility from the start of each component**: labelled buttons, `aria-current`, `inert` off-screen carousel slides, reduced-motion support, 44px touch targets.

---

## 9. Open items in this project

| #   | Item                                                                                                                     | Section       |
| --- | ------------------------------------------------------------------------------------------------------------------------ | ------------- |
| 1   | Set up the Sanity webhook; switch the endpoint to signature verification; generate a **new** secret locally              | 2.6, 5.1, 5.2 |
| 2   | Add ESLint (flat config with `eslint-config-next`), Vitest tests for `lib/data/map.ts`, and a GitHub Actions CI workflow | 6.1           |
| 3   | Move `public/seed/` photos out of Git (CMS/object storage, or ignore after import)                                       | 3.3           |
| 4   | Protect `main`; work on branches with preview deployments                                                                | 3.4           |
| 5   | Replace `any` in the data layer with `unknown` plus validation, or `sanity typegen` types                                | 6.2           |
| 6   | Remove the duplicate `<h1>` on collection pages                                                                          | 1.9           |
| 7   | Replace raw hex colours in components with theme tokens                                                                  | 6.5           |
| 8   | Get clean, licensed supplier photos (no watermark)                                                                       | 5.6           |
| 9   | Decide the owner of each homepage text (CMS), and remove or document the code defaults                                   | 2.5, 3.1      |
| 10  | Add `"engines": {"node": ">=20.9"}` to `package.json`                                                                    | 3.5           |

---

## 10. Update log

| Date       | Change                                                                                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------- |
| 2026-12-17 | File created from a review of the full development history (41 commits) and the codebase at commit `0e6e018`. |
