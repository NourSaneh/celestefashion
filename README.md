# Celeste: website + dashboard

A showcase site for Celeste (Next.js 16, Tailwind CSS 4) with a Sanity dashboard at **/studio**, where you add collections, products, prices, sizes, colours and photos. Every product page has an **Ask on WhatsApp** button that pre-fills the piece, colour and size.

Until you connect Sanity, the site runs on the sample catalogue in `seed/`, so you can preview it straight away.

See **[Project structure](#project-structure)** at the end for where everything lives and how to make common changes.

---

## 1. Run it on your computer

Needs [Node.js](https://nodejs.org) 20.19 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. You'll see the site with the sample products.

## 2. Create the Sanity project (free)

1. Sign up at [sanity.io](https://www.sanity.io) and go to [sanity.io/manage](https://www.sanity.io/manage) → **Create new project** (name it _Celeste_, dataset _production_).
2. Copy the **Project ID** into `.env.local`:
   ```
   NEXT_PUBLIC_SANITY_PROJECT_ID=abc123xy
   NEXT_PUBLIC_SANITY_DATASET=production
   ```
3. In the project → **API → CORS origins**, add `http://localhost:3000` and tick **Allow credentials**. (Later, add your live address too.)

## 3. Import the starter catalogue

1. In the project → **API → Tokens** → _Add API token_, permission **Editor**. Paste it into `.env.local` as `SANITY_API_WRITE_TOKEN`.
2. Run:

   ```bash
   npm run seed
   ```

   This uploads the 6 collections, 166 products and their photos (it takes a few minutes). You can delete the token afterwards.

   Running it again later only **adds** what's new (for example after new products are added to `seed/`). Anything you already edited in the dashboard is left alone. To reset everything back to the starter catalogue: `npm run seed -- --overwrite`.

Restart `npm run dev`, then open http://localhost:3000/studio and log in. Everything is now editable.

## 4. Using the dashboard

| To…                                                                     | Go to                                                       |
| ----------------------------------------------------------------------- | ----------------------------------------------------------- |
| Set the WhatsApp number, announcement bar, homepage text, social links  | **Site settings**                                           |
| Add or edit a collection (name, Italian subtitle, fabric swatch, order) | **Collections**                                             |
| Change the Women / Men / Kids / Accessories photos                      | **Site settings → Women / Men / Kids / Accessories photos** |
| Add a product                                                           | **All products → +**                                        |

A product has three tabs:

- **Basics**: name, _Generate_ the web address, code, collection, **For** (Women / Men / Kids, tick several for unisex pieces) and **Type** (Dresses, Sets, Swim, Bags …), which drive the filters and the /women, /men, /kids pages. Pieces typed as Earrings, Necklaces, Hats, Caps, Bags, Scarves, Pareos or Beach towels appear on **/accessories** instead (still filterable by Women / Men); kids pieces also get a **Girls / Boys** tick; price, sale price, sizes (type a size and press Enter), sold out, "New" label (ticked pieces appear in _New arrivals_ on the homepage), position.
- **Colours & photos**: one entry per colour, with a name, a swatch hex code (e.g. `#1fa3c9`) and its photos. Drag to reorder; the first photo is the main one, and the second shows on hover.
- **Details**: description, highlights, fabric, fit note, care, made in.

Press **Publish**. With the webhook from step 6 the site updates straight away; without it, within an hour. Leave the price empty to show "Price on request".

Tips: photos can be any size; Sanity resizes and compresses them for each screen. Use the **hotspot** (crop icon) on a photo to choose which part stays in view.

### Replacing many photos at once

1. Save each new photo in `public/seed/` under the **same file name** as the photo it replaces (for example `dc126.jpg`).
2. List those file names in `scripts/replace-photos.txt`.
3. Preview, then apply (needs `SANITY_API_WRITE_TOKEN` in `.env.local`):

```bash
npm run photos:replace -- --dry   # shows what would change
npm run photos:replace            # swaps the photos in the dashboard
```

Every product, hero look or section photo that used the old picture gets the new one. Photos you already changed by hand in the dashboard are skipped; add `--force` to place them by product code and colour instead (`npm run photos:replace -- --force --dry` to preview).

## 5. Put it online

Any Next.js host works. Free options that allow a business site: **Netlify** or **Cloudflare Pages** (Vercel's free plan is for non-commercial use, so use Vercel Pro if you prefer Vercel).

1. Push this folder to a GitHub repository (the `.env.local` file is ignored on purpose; never commit it).
2. On the host, import the repo. The build command `npm run build` is detected automatically.
3. Add the environment variables: `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `NEXT_PUBLIC_SITE_URL` (your address, e.g. `https://celeste.ae`) and `SANITY_REVALIDATE_SECRET` (any long random text).
4. In sanity.io/manage → **API → CORS origins**, add your live address with credentials allowed.
5. Connect your domain in the host's domain settings.

### Register the dashboard with Sanity (live site: celestefashion.vercel.app)

The dashboard lives inside the site at **https://celestefashion.vercel.app/studio**. Tell Sanity about it once, from this folder on your computer:

```bash
npx sanity login            # once, opens the browser
npm run studio:register     # = npx sanity@latest deploy --external --url https://celestefashion.vercel.app/studio
npm run studio:cors         # allows the live address to log in to the dashboard
```

`studio:register` lists the Studio in sanity.io/manage and uploads the schema; `studio:cors` adds `https://celestefashion.vercel.app` to the allowed origins with credentials. If you later move to your own domain, change both addresses in `package.json` and run them again.

## 6. Instant updates (recommended)

1. Make up a long random password and add it in Vercel → Settings → **Environment Variables** as `SANITY_REVALIDATE_SECRET`, then redeploy.
2. In sanity.io/manage → **API → Webhooks** → _Create_:
   - URL: `https://celestefashion.vercel.app/api/revalidate?secret=THAT_PASSWORD`
   - Dataset: production, trigger on create/update/delete, HTTP method **POST**.

Now pages refresh the moment you hit Publish.

### How the site stays fast and inside Sanity's free plan

- **Visitors never touch Sanity's query API.** Pages are built once and served from Vercel's cache worldwide; Vercel also spreads the traffic (no load balancer to manage).
- **Pages are rebuilt at most once an hour**, or right after you publish (webhook). Each query result is shared by every page that needs it, and goes to Sanity's API CDN (1M requests/month free).
- **Photos** come from Sanity's image CDN, which doesn't count as requests, only bandwidth (100 GB/month free). Each visitor downloads only the size their screen needs, as WebP/AVIF.
- **Pages are light**: list pages carry only what a card shows; the full details load on the product page.
- **Long lists draw 24 cards first** and add more as you scroll.
- **Search engines** get `/sitemap.xml` (every page), `/robots.txt` (keeps the dashboard out) and product details (price, photos, availability) on each product page. When you move to your own domain, set `NEXT_PUBLIC_SITE_URL` so these use it.
- **Switching sections is instant**: the menu and section tabs fetch those pages in the background, and pages already seen are reused for 5 minutes. Product pages load when you hover or tap a card.

---

### Notes

- Product names in the starter catalogue are working titles, and sizes are placeholders; change them in the dashboard.
- Supplier photos carry watermarks; replace them with clean files when you have them, and make sure you're allowed to use them.
- On Sanity's free plan your published content is publicly readable through the API. That's fine for a showcase, but don't store private notes (supplier costs, contacts) in the dashboard.
- The intro plays once per browser session. Visitors can skip it with the button or Esc, and the footer has "Replay the window intro".

## Moving to Hostinger (or any Node.js host)

Nothing in the code is tied to Vercel. On Hostinger you need a plan with **Node.js web apps** (Business web hosting or a Cloud plan); the basic shared plans that only run PHP/WordPress can't run this site.

1. In Hostinger: **Websites → Create site → Web App**, connect the GitHub repo `NourSaneh/celestefashion`, branch `main`. Build command `npm run build`, start command `npm start`, Node 20 or newer.
2. Add the same environment variables you have in Vercel (`NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `SANITY_REVALIDATE_SECRET`), and set `NEXT_PUBLIC_SITE_URL` to the new address, e.g. `https://celeste.ae`.
3. Point your domain at Hostinger and turn on its **CDN** (included on Cloud plans), so photos and pages are served close to visitors, as Vercel did.
4. Update the addresses that mention `celestefashion.vercel.app`:
   - in `package.json`, the `studio:register` and `studio:cors` scripts → your new domain, then run both once;
   - in sanity.io/manage → **API → Webhooks**, the webhook URL → `https://YOUR-DOMAIN/api/revalidate?secret=…`.
5. Check: the homepage loads, `/studio` opens the dashboard, and a change you publish shows up straight away.

Caching works the same way there: pages are rebuilt at most once an hour or when you publish, and visitors never query Sanity directly.

---

## Project structure

```
app/                         Routes only: each file picks data and hands it to components
  (site)/layout.tsx          every shop page: announcement bar, header, page, footer
  (site)/page.tsx            homepage: a list of sections, top to bottom
  (site)/[collection]/       /women /men /kids /accessories AND /carretto /majolica …
  (site)/p/[slug]/           product pages
  studio/                    the dashboard (Sanity Studio)
  api/revalidate/            webhook that refreshes pages when you publish
  globals.css                index of the style files below

components/
  layout/                    Header, Nav (menu + phone drawer), Footer, AnnouncementBar
  home/                      Hero, ShopSections (+ SectionPanels), CollectionsBoard, NewThisWeek, Story, OrderBand
  pages/                     SectionPage + SectionBrowser (/women …: photo, tabs and filters together), CollectionPage (/carretto …), Breadcrumbs
  catalog/                   ProductCard, ProductList, FilterRows + useFacets (filter logic), ProductGrid (filters + list), ProductView, Price, Swatch
  intro/                     Intro (wrapper) → IntroScene (timing, parallax) + storage.ts
  ui/                        Pic (responsive photos), Reveal (scroll-in animation)

lib/
  catalog.ts                 ★ the shop's vocabulary: sections, product types, accessory types, Girls/Boys, sizes
  site.ts                    brand name, menu links, WhatsApp greeting
  types.ts                   Product, Collection, Settings …
  format.ts                  prices, WhatsApp links
  data/                      where content comes from
    index.ts                 the functions pages use (getSettings, getProduct …)
    source.ts                what a content source must provide, and default settings
    sanity.ts + queries.ts   the live dashboard (GROQ queries)
    seed.ts                  the sample catalogue, used until Sanity is connected

sanity/schemaTypes/          what the dashboard lets you edit (product, collection, site settings)
styles/                      CSS too detailed for Tailwind classes: theme, motion, intro, collections, sections
scripts/import-seed.mjs      `npm run seed`: imports seed/ into Sanity
seed/ + public/seed/         starter catalogue and its photos
public/intro/                intro artwork
```

**Rules of thumb**

- Pages never talk to Sanity directly. They call `@/lib/data`, so the content source can change without touching them.
- Lists that appear in several places (sections, product types, sizes) live only in `lib/catalog.ts`. The dashboard, filters, menu and homepage all read from it.
- Styling uses Tailwind classes in the component. Only multi-step animations and effects go in `styles/`.

### Common changes

| I want to…                                | Change                                                                                                                                                                                                                                                               |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Add a product type (e.g. "Sunglasses")    | Add it to `CLOTHING_TYPES` or `ACCESSORY_TYPES` in `lib/catalog.ts`. It appears in the dashboard dropdown and the filters; accessory types go to /accessories automatically.                                                                                         |
| Add a whole section (e.g. "Home")         | Add it to `SECTIONS` in `lib/catalog.ts`, then add its filter rows in `FACETS` (`components/pages/SectionPage.tsx`) and its rule in `inSection` (`lib/data/queries.ts` and `lib/data/seed.ts`). The page, menu link, homepage panel and dashboard photo slot follow. |
| Add, remove or reorder a homepage section | `app/(site)/page.tsx`: it's a short list of components.                                                                                                                                                                                                              |
| Change a menu link                        | `NAV_LINKS` in `lib/site.ts`.                                                                                                                                                                                                                                        |
| Change colours or fonts                   | `@theme` in `styles/theme.css` (taken from the logo; they become classes like `bg-blue`, `text-rose`).                                                                                                                                                               |
| Add a field to products (e.g. "Material") | Add it in `sanity/schemaTypes/product.ts`, to `PRODUCT` in `lib/data/queries.ts`, to `Product` in `lib/types.ts`, then show it in `components/catalog/ProductView.tsx`.                                                                                              |
| Change the intro                          | Look: `styles/intro.css` · timing: `components/intro/IntroScene.tsx`.                                                                                                                                                                                                |

### Before you push

```bash
npm run check    # TypeScript + formatting
npm run format   # fix formatting
npm run build    # the same build Vercel runs
```

VS Code: install the recommended extensions when prompted (Prettier, Tailwind). Files are then formatted on save, and the project's own TypeScript version is used.
