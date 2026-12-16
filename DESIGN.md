# Design Guide: E-commerce

A reusable design system for online stores, written first for **Celeste** (Italian resort wear) and meant to carry over to any future shop.

- **Part A** covers the foundations: principles, tokens, type, colour, spacing, imagery and motion.
- **Part B** covers the e-commerce patterns, page by page: listing, product page, bag, checkout, account.
- **Part C** covers quality bars: accessibility, performance, trust, and the checklists to run before shipping.

Values marked **Celeste** are this brand's choices. Swap them for another brand, but keep the structure, the scales and the rules.

> **Status:** Celeste today is a showcase that takes orders on WhatsApp. Patterns marked **(future)** apply once a bag and checkout exist. Design them in this style from day one, so the shop doesn't look bolted on later.

---

## Contents

**Part A: Foundations**

1. [Principles](#1-principles)
2. [Brand direction (Celeste)](#2-brand-direction-celeste)
3. [Colour](#3-colour)
4. [Typography](#4-typography)
5. [Spacing, layout and grid](#5-spacing-layout-and-grid)
6. [Shape, borders and elevation](#6-shape-borders-and-elevation)
7. [Imagery and product photography](#7-imagery-and-product-photography)
8. [Motion](#8-motion)
9. [Voice and microcopy](#9-voice-and-microcopy)

**Part B: E-commerce patterns**

10. [Global: header, navigation, search, footer](#10-global-header-navigation-search-footer)
11. [Homepage](#11-homepage)
12. [Product listing (category and collection pages)](#12-product-listing-category-and-collection-pages)
13. [Product card](#13-product-card)
14. [Product detail page](#14-product-detail-page)
15. [Bag (future)](#15-bag-future)
16. [Checkout (future)](#16-checkout-future)
17. [Account, orders and post-purchase (future)](#17-account-orders-and-post-purchase-future)
18. [States: empty, loading, error, out of stock](#18-states-empty-loading-error-out-of-stock)

**Part C: Quality bars**

19. [Accessibility](#19-accessibility)
20. [Performance budgets](#20-performance-budgets)
21. [Trust and conversion](#21-trust-and-conversion)
22. [Checklists](#22-checklists)
23. [Changing this guide](#23-changing-this-guide)

---

# Part A: Foundations

## 1. Principles

These decide every argument:

1. **The product is the hero.** Every screen exists to show products and help people choose. Decoration that pushes products down the page is a cost, not a feature.
2. **Calm frame, colourful content.** Prints, photos and colour belong to the products. The interface stays quiet (ivory, navy, thin lines), so the clothes are the loudest thing on the page.
3. **One signature moment.** A brand gets one memorable flourish (Celeste: the window intro). Everything else is plain, fast and predictable.
4. **Show the decision information early.** Price, colours, sizes, delivery and returns must be visible without hunting. Uncertainty kills orders.
5. **Mobile first, thumb first.** Most fashion traffic is on phones. Design at 360px wide first, put primary actions within thumb reach, and use 44px minimum touch targets.
6. **Consistency beats novelty.** A shopper who learns one card, one filter and one button should never have to learn a second version.
7. **Fast is a feature.** A beautiful page that loads slowly is a page people leave.

---

## 2. Brand direction (Celeste)

**Direction: "Riviera editorial."** Think of a printed resort-wear catalogue, not a tech product: generous ivory space, Roman capitals, a sun-faded Mediterranean palette, real photography, and very little interface chrome.

| Do                                                                     | Don't                                                    |
| ---------------------------------------------------------------------- | -------------------------------------------------------- |
| Ivory backgrounds, navy text, thin cream rules                         | Gradients, glassmorphism, neon accents                   |
| Roman capitals (Cinzel) for names and headings, short and confident    | Italic sub-lines under every heading                     |
| Colour from the products and photos                                    | Multicoloured UI (rainbow buttons and badges)            |
| One accent per screen (rose for "New", a sale price, the active state) | Rose, lemon and turquoise all competing on one screen    |
| Real Italian places, fabrics and details                               | Stock "luxury" clichés, AI-looking illustrations         |
| Sticky, simple navigation and filters                                  | Parallax, scroll-jacking, auto-playing videos with sound |

**Reference style (not to copy):** heritage Mediterranean fashion and homeware brands' online stores, and premium resort-wear e-shops. Their common traits: full-bleed product photography, small uppercase labels, lots of whitespace, very few colours in the interface, and fast, plain product grids.

---

## 3. Colour

### 3.1 Tokens (Celeste)

Defined once in `styles/theme.css`. Components use **token names only**, never raw hex values.

| Token      | Hex       | Role                                                                  |
| ---------- | --------- | --------------------------------------------------------------------- |
| `ivory`    | `#fdf5e3` | Page background                                                       |
| `card`     | `#fffbf2` | Raised surfaces: panels, inputs, chips                                |
| `line`     | `#ece0c6` | Hairlines and borders (decorative only, never the only sign of state) |
| `ink`      | `#262b30` | Body text                                                             |
| `muted`    | `#5d625e` | Secondary text: captions, codes, helper text                          |
| `blue`     | `#043869` | Headings, primary buttons, links, active states                       |
| `navy`     | `#032a50` | Dark bands: announcement bar, footer                                  |
| `majolica` | `#1b73a6` | Secondary accent (illustrations, info states)                         |
| `sea`      | `#57adbb` | Decorative only (too light for text)                                  |
| `rose`     | `#f43971` | Accent fills: "New" badge, highlights                                 |
| `rose-ink` | `#c2185b` | Rose for **text and small labels**, sale prices, errors               |
| `lemon`    | `#fcca32` | Focus ring, small highlights on dark backgrounds                      |

**To add:** `placeholder` (`#eef0f2`, image loading box), `success` (`#178246`) and `warning` (a darkened lemon for text). These currently appear as raw hex in components.

### 3.2 Contrast (measured)

WCAG AA needs **4.5:1** for normal text and **3:1** for large text (24px+, or 19px+ bold) and for interface parts such as borders of inputs and icons.

| Pair                  | Ratio | Use for                                            |
| --------------------- | ----- | -------------------------------------------------- |
| `ink` on `ivory`      | 13.2  | Body text                                          |
| `blue` on `ivory`     | 10.9  | Headings, links, buttons                           |
| `ivory` on `blue`     | 10.9  | Primary button label                               |
| `muted` on `ivory`    | 5.7   | Secondary text (the lightest allowed for text)     |
| `rose-ink` on `ivory` | 5.4   | Sale price, error text, small labels               |
| `white` on `rose-ink` | 5.9   | Badges with text                                   |
| `majolica` on `ivory` | 4.8   | Small links (OK)                                   |
| `rose` on `ivory`     | 3.4   | **Large text or decoration only**                  |
| `white` on `rose`     | 3.7   | **Large or bold only**, so prefer `rose-ink`       |
| `sea` on `ivory`      | 2.4   | **Never for text**                                 |
| `line` on `ivory`     | 1.2   | Decoration only: never the only border of an input |

### 3.3 Usage rules

- **60 / 30 / 10:** about 60% ivory and card, 30% product photography, 10% navy. Rose stays under 2%.
- **One accent per view.** If "New" badges are rose, the sale price is rose-ink, and nothing else on that screen is rose.
- **Price colour:** regular price `ink`. Sale price `rose-ink`, with the old price `muted` and struck through.
- **States are never colour-only.** Selected sizes get a filled background **and** a check or weight change. Errors get an icon and a message.
- **Dark bands** (announcement bar, footer) use `navy` with `ivory` text and `lemon` details.

---

## 4. Typography

### 4.1 Families (Celeste)

| Role                    | Family                           | Why                                                          |
| ----------------------- | -------------------------------- | ------------------------------------------------------------ |
| Display and headings    | **Cinzel** 500/600 (self-hosted) | Roman capitals that echo the logo; reads as Italian heritage |
| Body, interface, prices | **Jost** 400/500 (self-hosted)   | Clean geometric sans; clear numerals for prices              |

Cinzel is capitals-only in feel, so use it for **short** text only: page titles, section headings, product names. Never for paragraphs, buttons or prices.

### 4.2 Type scale (use only these)

The current code uses about 8 heading sizes and 7 letter-spacings. Collapse them to this scale.

| Token     | Size (mobile → desktop)          | Family/weight             | Line height | Tracking   | Use                                         |
| --------- | -------------------------------- | ------------------------- | ----------- | ---------- | ------------------------------------------- |
| `display` | `clamp(34px, 4.5vw, 56px)`       | Cinzel 500                | 1.05        | 0.02em     | Homepage headline only                      |
| `h1`      | `clamp(28px, 3.4vw, 44px)`       | Cinzel 500                | 1.1         | 0.02em     | Page titles (Women, Carretto, product)      |
| `h2`      | `clamp(24px, 2.6vw, 34px)`       | Cinzel 500                | 1.15        | 0.02em     | Section headings                            |
| `h3`      | `15px → 17px`                    | Cinzel 500                | 1.25        | 0.02em     | Product names on cards                      |
| `body-lg` | `17px`                           | Jost 400                  | 1.6         | 0          | Intros, product description                 |
| `body`    | `15px`                           | Jost 400                  | 1.6         | 0          | Default text                                |
| `small`   | `13px`                           | Jost 400                  | 1.5         | 0          | Helper text, codes, captions                |
| `label`   | `12px`                           | Jost 500                  | 1.3         | **0.16em** | Uppercase labels: FOR, TYPE, NEW, 32 PIECES |
| `button`  | `15px`                           | Jost 500                  | 1           | 0.06em     | Buttons (sentence case)                     |
| `price`   | `15px` card, `22px` product page | Jost 500, tabular numbers | 1.2         | 0          | All prices                                  |

Rules:

- **Two letter-spacings only** beyond normal: `0.02em` (headings) and `0.16em` (uppercase labels).
- **Uppercase is for labels only** (12–13px). Headings use Cinzel's built-in capitals; buttons are sentence case ("Add to bag", not "ADD TO BAG").
- **Line length:** 45–75 characters for paragraphs (`max-width: 36em`).
- **Prices use tabular numbers** so they line up in lists and bags: `font-variant-numeric: tabular-nums`.

```css
/* theme.css: one place for the scale */
@utility text-label {
  font: 500 12px/1.3 var(--font-sans);
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
@utility price {
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
```

---

## 5. Spacing, layout and grid

### 5.1 Spacing scale (4px base)

`4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96` (Tailwind `1 2 3 4 6 8 12 16 24`). Don't use values in between.

| Between                                | Mobile | Desktop |
| -------------------------------------- | ------ | ------- |
| Label → its control                    | 8      | 8       |
| Related items (chips, card text lines) | 8–12   | 8–12    |
| Card image → card text                 | 12     | 16      |
| Groups inside a section                | 24     | 32      |
| Section heading → section content      | 24     | 32      |
| Section → section                      | 48     | 80–96   |

### 5.2 Page layout

- **Max content width:** 1240px, centred. Side padding 20px (mobile) and 20–32px (desktop). Full-bleed is allowed for hero photography and dark bands.
- **Breakpoints:** `sm 640`, `md 768`, `lg 1024`, `xl 1280`. Design at **360**, check at **390, 768, 1024, 1280, 1440**.
- **Above-the-fold budget (e-commerce rule):** on every listing page, the **first product image must start in the top 60% of the screen** at 360×780 and 1280×720.

### 5.3 Grids

| Context              | Mobile                         | Tablet  | Desktop                            | Gap       |
| -------------------- | ------------------------------ | ------- | ---------------------------------- | --------- |
| Product listing      | 2 columns                      | 3       | 4 (3 with a filter sidebar)        | 12 / 24px |
| Homepage product row | Swipe row (~1.6 cards visible) | 4       | 5                                  | 12 / 24px |
| Product page         | Stacked                        | Stacked | 7/12 gallery + 5/12 details        | 48px      |
| Bag (future)         | Stacked                        | Stacked | 8/12 items + 4/12 summary (sticky) | 48px      |

Use `grid-template-columns: repeat(N, minmax(0, 1fr))`. `minmax(0, …)` stops long words from breaking the grid.

---

## 6. Shape, borders and elevation

| Element                     | Radius                  | Border                         | Shadow                                  |
| --------------------------- | ----------------------- | ------------------------------ | --------------------------------------- |
| Buttons, chips, badges      | Full (pill)             | 1.5px `blue/30` (secondary)    | None                                    |
| Inputs and selects (future) | 12px                    | 1px `ink/30` (≥3:1 with ivory) | None; focus = 3px lemon ring            |
| Product images              | **0** (square corners)  | None                           | None                                    |
| Panels, popovers, drawers   | 16px                    | 1px `line`                     | `0 18px 40px -30px rgb(4 56 105 / .35)` |
| Modals, bag drawer (future) | 16px top (mobile sheet) | None                           | `0 24px 60px -20px rgb(4 56 105 / .4)`  |

- **Photos stay square-cornered.** Rounding product photos makes a store look like an app template.
- Only **floating** things (drawers, popovers, sticky bars) get shadows. Cards don't.

---

## 7. Imagery and product photography

Photography does most of the selling. Rules for every product shoot or supplier request:

### 7.1 Product photos

| Rule           | Standard                                                                                                                |
| -------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Ratio          | **4:5 portrait** (e.g. 1600×2000). The same ratio for every product, always.                                            |
| Background     | One consistent background per category (plain light grey or soft blue), never mixed in a grid                           |
| Framing        | Full-length for dresses and sets, head to mid-thigh for tops; leave about 8% space above the head                       |
| Required shots | 1) front, on model · 2) back · 3) detail (print or lace close-up) · 4) flat lay or still life · 5) lifestyle (optional) |
| Colours        | Every colour variant has at least the front shot                                                                        |
| No             | Watermarks, other brands' logos, text on images, heavy filters                                                          |
| Files          | Upload at about 2000px. The site serves WebP/AVIF at the size needed.                                                   |

**Card image swap:** image 1 = front on model, image 2 (shown on hover) = back or detail. Consistent order makes the hover feel deliberate.

### 7.2 Editorial and lifestyle

- Real locations (coast, terraces, lemon groves), daylight, natural skin.
- Use it in the hero, collection headers and Our story, **never inside the product grid**, where it breaks the rhythm.
- Leave negative space in hero photos if text will ever sit on them. Otherwise put text **under** the image (a lesson from this project).

### 7.3 Fabric swatches (Celeste signature)

Collection samples with pinked edges are a brand device. Keep them for collection navigation only, at a consistent 1:1 ratio.

---

## 8. Motion

| Token  | Duration | Easing                     | Use                               |
| ------ | -------- | -------------------------- | --------------------------------- |
| `fast` | 150ms    | `ease-out`                 | Hover colour, focus, chip select  |
| `base` | 250ms    | `cubic-bezier(.2,.7,.2,1)` | Image swap, accordions, dropdowns |
| `slow` | 400ms    | `cubic-bezier(.2,.7,.2,1)` | Drawers, bag slide-in, modals     |

- Animate **opacity and transform only** (never width, height or top), so motion stays smooth on cheap phones.
- **Allowed:** image cross-fades, drawer slides, a gentle hero carousel (auto-advance ≥5s, pauses on interaction), confirmation feedback ("Added ✓").
- **Not allowed:** scroll-jacking, parallax on product grids, entrance animations on every card, anything that delays seeing a price.
- Respect `prefers-reduced-motion`: replace movement with instant changes.

---

## 9. Voice and microcopy

**Voice:** warm, sunny, brief, specific. Italian touches (Carretto, Pizzo Bianco), not Italian clichés.

| Situation        | Write                                                        | Not                              |
| ---------------- | ------------------------------------------------------------ | -------------------------------- |
| Primary button   | **Add to bag** · **Order on WhatsApp**                       | Buy now!!! · Submit · Click here |
| Section headings | New arrivals · Collections · How to order                    | "Discover our curated world of…" |
| Price on request | Price on request                                             | Contact us for pricing info      |
| Stock            | Only 2 left in M                                             | HURRY! Selling fast!             |
| Errors           | "That code has expired. Try another or continue without it." | "Error 422" · "Invalid input"    |
| Empty states     | "Nothing in this size yet. **Clear filters**"                | "No results"                     |

Rules:

- **Sentence case** everywhere except labels and Cinzel headings.
- **Never invent urgency.** Fake timers and fake stock counts destroy trust and are illegal in many markets.
- **Specific beats clever:** "Free delivery across the UAE, 2–3 days" beats "Fast shipping".
- Every error says what happened and what to do next.

---

# Part B: E-commerce patterns

## 10. Global: header, navigation, search, footer

### 10.1 Announcement bar

- One message at a time on mobile (or a slow, pausable marquee). Up to 3 rotating messages, ordered by importance: **delivery and returns → new collection → offer**.
- Navy background, ivory text, 13px, sentence case.

### 10.2 Header

| Element      | Mobile                                                    | Desktop                                                    |
| ------------ | --------------------------------------------------------- | ---------------------------------------------------------- |
| Height       | 56–64px, sticky; hides on scroll down, shows on scroll up | 64–72px, sticky                                            |
| Left         | Menu (icon + "Menu" label)                                | Logo                                                       |
| Centre/right | Logo                                                      | Women · Men · Kids · Accessories · Collections · Our story |
| Right        | Search icon, Bag icon with count **(future)**             | Search, Account **(future)**, Bag with count               |

- The active section is underlined (2px rose) **and** has `aria-current="page"`.
- **(Future) Mega menu** on desktop: one panel per section with a category list, collections, and one editorial image. Open on hover **and** click/Enter; close on Esc.

### 10.3 Search (future, needed above about 150 products)

- A full-width field on focus. Show **suggestions as you type**: products with thumbnails and prices, plus collections.
- Forgive typos and plurals ("kaftans" → kaftan; "carreto" → Carretto).
- Results page = a listing page (section 12), with the query as the title.
- "No results" page: show the spelling suggestion, popular categories and new arrivals. Never a dead end.

### 10.4 Footer

Navy band. Columns: **Shop** (sections), **Help** (delivery, returns, size guide, FAQ, contact), **About** (story, Instagram, TikTok), **Contact** (WhatsApp, email, hours). Add payment-method icons and a newsletter field **(future)**. Legal links (privacy, terms) at the bottom.

---

## 11. Homepage

Order by intent: **show → browse → trust → convert.**

1. **Hero:** 3 looks side by side on desktop, one swipeable look on mobile, headline **under** the images, each look linking to its product ("Shop this look").
2. **Shop by section:** Women / Men / Kids / Accessories, tall photo panels with the piece count.
3. **Collections:** fabric swatches (signature device).
4. **New arrivals:** a product row (swipe on mobile, 5 columns on desktop) with "View all".
5. **(Future) Best sellers or Editor's picks:** a second product row.
6. **Our story:** small, quiet, a single image and a paragraph.
7. **FAQ:** delivery, sizes, returns, payment (accordion).
8. **How to order / service band:** WhatsApp now; delivery, returns and secure payment icons later.

Rules: **at most one** full-screen element (the hero), and **at least two** product-led sections above the story.

---

## 12. Product listing (category and collection pages)

The most-used page in any store. Layout proven on this project:

**Desktop (≥1024px):** a **sticky left column** (280px) with title, item count, filters and related collections. **Products start at the top** of the right column.
**Mobile:** compact header (title plus count on one row), then **one-line filter rows** or a "Filters" button opening a full-height sheet, then a 2-column grid.

### 12.1 Header

- Title (`h1`), item count ("32 pieces"), optional one-line description (hidden on mobile if it pushes products down).
- Breadcrumbs: `Home / Women / Dresses`.

### 12.2 Filters

| Rule                                       | Standard                                                                                                           |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Order                                      | The most decisive first: **Category/Type → Size → Colour → Collection → Price**                                    |
| Control                                    | Chips for under 8 options; checkbox lists with "Show more" beyond that; a range slider plus inputs for price       |
| Multi-select                               | Allowed within a filter (Dresses + Sets); combine filters with AND                                                 |
| Feedback                                   | The count updates live ("12 pieces"); selected filters appear as removable chips above the grid with **Clear all** |
| Zero results                               | Never show a filter option that leads to 0 results; hide it or show "(0)" disabled                                 |
| URL                                        | Filters live in the URL (`?type=dresses&size=m`), so results can be shared and the Back button works               |
| Mobile sheet **(future, as filters grow)** | Full-height sheet, sticky footer: **Clear** · **Show 12 pieces**                                                   |

### 12.3 Sort (future)

Options: **Recommended** (default) · **Newest** · **Price low–high** · **Price high–low**. Use a select on desktop next to the count, and a button in the mobile filter bar.

### 12.4 Pagination

Show 24 items, then **load more as you scroll** (with "Showing 24 of 89" and a real "Load more" button as a fallback). Restore the scroll position when users come back from a product.

---

## 13. Product card

The most repeated element in the store, so it gets the strictest spec.

```
┌──────────────────────┐
│ [NEW]                │  ← one badge max, top-left (rose bg, white 12px label)
│                      │
│     image 4:5        │  ← image 1; image 2 on hover (desktop)
│                      │
│                 [♡]  │  ← wishlist (future), 44px target
└──────────────────────┘
Carretto Ruffle Dress      ← h3, max 2 lines, space for 2 reserved
AED 450   AED 520          ← price (sale: rose-ink + muted struck-through)
● ● ● ● +2                 ← colour dots (max 4 + count), swap the image on tap/hover
XS–XL                      ← size range (small, muted), or "One size"
```

| Rule                   | Standard                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------- |
| Whole card clickable   | Image and name link to the product. Dots and wishlist are separate buttons inside it.             |
| Fixed text heights     | Name: 2 lines reserved (`line-clamp-2` + `min-height`), so rows align                             |
| Badges                 | One at most: **New** · **Sale -15%** · **Low stock** · **Sold out**, in that priority             |
| Colour dots            | 28px targets on mobile, a selected ring, `aria-label="Show in Giallo"`                            |
| Image swap             | Never show an empty box: keep the old image until the new one has decoded                         |
| Quick add **(future)** | Desktop: "Quick add" appears on hover, opens a size picker. Mobile: none; go to the product page. |
| Don't                  | Ratings stars with no reviews, long descriptions, multiple CTAs, rounded image corners            |

---

## 14. Product detail page

The page that converts. Everything needed to decide sits **in the first screen** on desktop and **within one scroll** on mobile.

### 14.1 Layout

- **Desktop:** gallery on the left (7/12), with thumbnails on the left edge or a 2-column grid of all images. Details on the right (5/12), **sticky**, so the buy button stays visible while scrolling the photos.
- **Mobile:** a swipeable full-width gallery with dots and image count ("1/5"), details underneath, and a **sticky bottom bar** with price and the primary button once the main button scrolls away.

### 14.2 Details column, top to bottom

1. Breadcrumb (small)
2. **Product name** (`h1`), then the product code (small, muted)
3. **Price** (with sale formatting), plus a tax note if required
4. **Colour:** swatch buttons with the selected colour's name shown ("Colour: Giallo"). Changing colour changes the gallery.
5. **Size:** buttons in size order; sold-out sizes crossed out but still visible (with "Notify me" in future). A **Size guide** link next to the label opens a sheet with measurements in cm/in and "how to measure".
6. **Primary action:** full-width, 52–56px tall, `blue`:
   - today: **Order on WhatsApp** (pre-filled with product, colour, size)
   - future: **Add to bag** → confirmation ("Added ✓" plus a bag drawer)
7. Secondary action: wishlist **(future)**, outline style
8. **Delivery and returns** summary, always visible, 2–3 lines with icons: "Free delivery across the UAE, 2–3 days · Easy returns within 14 days"
9. Accordions: **Description** (open by default) · **Fabric & care** · **Fit & sizing** · **Delivery & returns**
10. **More from this collection**, plus **"View all <collection> →"**

### 14.3 Validation behaviour (future)

If someone presses **Add to bag** without a size, don't disable the button. Scroll to the size row, highlight it, and say "Choose a size". Disabled buttons with no explanation frustrate shoppers.

### 14.4 Structured data

Each product page outputs `Product` JSON-LD with name, images, SKU, brand, price, currency and availability, so search engines show rich results. (Already implemented: `components/seo/ProductJsonLd.tsx`.)

---

## 15. Bag (future)

### 15.1 Bag drawer (after Add to bag)

A slide-in panel from the right (a bottom sheet on mobile) showing the item just added, the bag subtotal, **View bag** and **Checkout**. Don't send shoppers to another page automatically; let them keep browsing.

### 15.2 Bag page

| Area                        | Content                                                                                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Items                       | Image (links to product) · name · colour · size (editable in place) · quantity stepper · price · Remove (with **Undo**)                                 |
| Summary (sticky on desktop) | Subtotal · delivery (shown, even if "Free") · discount · **Total** · promo-code field (collapsed: "Have a code?") · **Checkout** button · payment icons |
| Reassurance                 | Delivery estimate, returns policy, secure payment                                                                                                       |
| Empty bag                   | "Your bag is empty" plus New arrivals and the sections; never a blank page                                                                              |

- Show **free-delivery progress** if there's a threshold ("AED 80 away from free delivery").
- Never surprise people with costs at the last step. Show delivery and taxes in the bag.

---

## 16. Checkout (future)

The rules that protect conversion:

1. **Guest checkout by default.** Offer account creation **after** payment ("Save your details for next time").
2. **Minimal steps:** Contact → Delivery → Payment → Review (or a single page with sections). Show progress.
3. **Distraction-free:** logo (links to the bag, not away), no main navigation, no promotions.
4. **Forms:**
   - one column, labels above fields (never placeholder-only)
   - correct input types and `autocomplete` (`email`, `tel`, `address-line1`, `postal-code`, `cc-number`)
   - a phone field with country code (UAE +971 default)
   - validate on blur, not on every keystroke; error messages under the field, in `rose-ink`, with an icon
5. **Payment:** wallets first on mobile (Apple Pay / Google Pay), then cards, then local options. Use the provider's hosted fields; **never handle raw card numbers yourself**.
6. **Order summary** always visible (collapsed on mobile: "Show order summary · AED 450").
7. **Primary button text** states the result and the amount: **"Pay AED 450"**.
8. **Confirmation page:** order number, what happens next, delivery estimate, WhatsApp/email contact, "Continue shopping". Send the same in an email.

```html
<!-- Labels, types and autocomplete: the browser fills most of checkout for the shopper -->
<label for="email">Email</label>
<input id="email" type="email" autocomplete="email" inputmode="email" required />
<label for="tel">Phone</label>
<input id="tel" type="tel" autocomplete="tel" inputmode="tel" required />
<label for="addr">Address</label>
<input id="addr" autocomplete="address-line1" required />
```

---

## 17. Account, orders and post-purchase (future)

- **Account:** orders, addresses, wishlist, details. Sign in with an email code or a password; social sign-in is optional.
- **Order page:** status timeline (Confirmed → Packed → Shipped → Delivered), tracking link, items, **Start a return** button.
- **Emails:** confirmation, shipped, delivered, return received, refund issued. All with the same design: logo, ivory, one button.
- **Wishlist:** works without an account (saved in the browser), and merges on sign-in.

---

## 18. States: empty, loading, error, out of stock

Every data-driven component must design all of these:

| State            | Pattern                                                                                                   |
| ---------------- | --------------------------------------------------------------------------------------------------------- |
| Loading          | Skeletons with the **exact** final layout (4:5 image box, 2 text lines). Never spinners for content.      |
| Image loading    | `placeholder` colour, or the photo's dominant colour; fade in at 250ms; no layout shift                   |
| Empty listing    | A message, the active filters with **Clear**, and suggestions (New arrivals)                              |
| Error (page)     | Branded page: "Something went wrong", **Try again**, **Home**. Keep header and footer.                    |
| Error (action)   | An inline message next to the control, plus a retry. Never only a toast.                                  |
| Out of stock     | Card: "Sold out" badge, image slightly muted. Product page: size crossed out, **Notify me** **(future)**. |
| Price on request | Replace the price with "Price on request"; the primary button stays "Order on WhatsApp"                   |
| Not found (404)  | Logo, "Page not found", buttons to the main sections, search **(future)**                                 |

---

# Part C: Quality bars

## 19. Accessibility

Target **WCAG 2.2 AA**; it's also good for sales.

- Contrast as in section 3.2. Never put text on `sea` or `rose` at small sizes.
- **Touch targets of 44×44px** minimum (chips, dots and icons included; enlarge the hit area if the visual is smaller).
- **Visible focus** everywhere: 3px `lemon` outline with a 3px offset (already global).
- **One `h1` per page**, headings in order. Don't duplicate headings for different breakpoints.
- Images: product photos get alt text such as "Carretto ruffle dress in Giallo, front view"; decorative images get `alt=""`.
- Buttons are `<button>`, links are `<a>`. Icon-only controls get `aria-label`.
- Selected states: `aria-pressed` (toggles), `aria-current` (navigation, carousel dots), `aria-expanded` (accordions, filters).
- Carousels: pausable, keyboard-operable, off-screen slides `inert`.
- Forms: real labels, errors linked with `aria-describedby`, and the error summary focused on submit.
- Respect `prefers-reduced-motion`.

---

## 20. Performance budgets

Fail the build or review if these are exceeded (mobile, 4G, mid-range phone):

| Metric                                | Budget                                          |
| ------------------------------------- | ----------------------------------------------- |
| Largest Contentful Paint (LCP)        | ≤ 2.5s                                          |
| Interaction to Next Paint (INP)       | ≤ 200ms                                         |
| Cumulative Layout Shift (CLS)         | ≤ 0.1                                           |
| Listing page HTML (compressed)        | ≤ 100 KB                                        |
| JavaScript on first load (compressed) | ≤ 170 KB                                        |
| Hero image                            | ≤ 200 KB, preloaded, `fetchpriority="high"`     |
| Images below the fold                 | Lazy, right-sized (`srcset`/`sizes`), WebP/AVIF |
| Fonts                                 | Self-hosted, ≤ 4 files, `font-display: swap`    |

Techniques that worked here: slim card projections, cached static pages, incremental grid rendering, warming the next image on hover, dominant-colour placeholders.

---

## 21. Trust and conversion

E-commerce lives on trust. Every store needs these visible:

- **Delivery** (cost, area, time) in the announcement bar, on the product page and in the bag.
- **Returns policy** in plain words, linked from the product page and the bag.
- **Contact:** WhatsApp, email, hours. A real business address in the footer.
- **Secure payment** icons near the payment button only, not scattered everywhere.
- **Social proof (future):** reviews with photos on product pages. Show the average only once there are 5 or more reviews; never fake them.
- **Size confidence:** a size guide, model height and size worn ("Model is 175 cm and wears S"), and fit notes ("Runs large").
- **Honest pricing:** total cost visible before checkout; no hidden fees, no fake discounts or countdowns.
- **Policies:** Privacy, Terms, Returns, Cookies, linked from the footer and from checkout.

---

## 22. Checklists

### Before shipping any page

- [ ] Checked at **360, 768, 1280** widths: nothing overlaps, nothing overflows, and long CMS text is tested.
- [ ] First product or main content visible without scrolling (section 5.2).
- [ ] Only tokens used: no raw hex values, no off-scale sizes or spacings.
- [ ] Empty, loading and error states designed.
- [ ] One `h1`, every control keyboard-reachable with visible focus, contrast passes.
- [ ] Lighthouse mobile: Performance ≥ 90, Accessibility = 100.
- [ ] Mockup approved **before** code for any visible layout change.

### Before shipping any product data

- [ ] Every product has: name, price (or "Price on request"), at least 1 colour with front photo, sizes, collection, description, fabric/care.
- [ ] Photos are 4:5, consistent background, no watermark, rights confirmed.
- [ ] Alt text is generated or written for photos.

### Before launching checkout (future)

- [ ] Guest checkout, wallet payments, hosted card fields.
- [ ] Delivery, taxes and total shown in the bag.
- [ ] Order confirmation page and email; refund and return flow tested.
- [ ] Policies published; analytics events for view_item, add_to_cart, begin_checkout, purchase.

---

## 23. Changing this guide

- Change a **token** in `styles/theme.css` and this file in the same commit.
- New component? Add its spec to Part B before or with the code: anatomy, states, mobile and desktop.
- Exceptions to the rules are written down here with a reason, or they're bugs.

| Date       | Change                                                                                                                                              |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-17 | Guide created: foundations from the current Celeste theme (contrast measured), e-commerce patterns for listing, product, bag, checkout and account. |
