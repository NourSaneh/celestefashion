import "server-only";
import { cache } from "react";
import { client } from "@/sanity/lib/client";
import { focus, imageSrcSet, imageUrl } from "@/sanity/lib/image";
import { isSanityConfigured } from "@/sanity/env";
import catalogue from "@/seed/catalogue.json";
import {
  ACCESSORY_TYPES,
  AUDIENCES,
  type Audience,
  type Collection,
  type Img,
  type Product,
  type Settings,
} from "./types";

/* ------------------------------------------------------------------ *
 * Content comes from Sanity once NEXT_PUBLIC_SANITY_PROJECT_ID is set.
 * Until then the site runs on the sample catalogue in /seed, so you can
 * preview it straight away.
 * ------------------------------------------------------------------ */

/**
 * Every query goes through here: a plain-string query, plain params and explicitly typed
 * caching options. (Passing literal query strings straight to client.fetch makes some
 * editor TypeScript versions try to type-check the GROQ itself and flag it.)
 */
type Params = Record<string, unknown>;
const fetchOpts: { next: { revalidate: number; tags: string[] } } = {
  next: { revalidate: 60, tags: ["sanity"] },
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sanity = <T = any>(query: string, params: Params = {}): Promise<T> =>
  (client.fetch as (q: string, p: Params, o: typeof fetchOpts) => Promise<T>)(
    query,
    params,
    fetchOpts,
  );
const label = (a: Audience) => AUDIENCES.find((x) => x.slug === a)!.label;

// ---------- Sanity ----------
// image fields: the asset id plus a tiny blurred preview (lqip) to show while the photo loads
const IMG = `asset->{_id, metadata{lqip}}, hotspot, crop`;
const productFields = `
  name, "slug": slug.current, code, audience, kidsFor, type, price, salePrice, sizes, soldOut, featured,
  description, features, fabric, fit, care, madeIn,
  colours[]{name, hex, images[]{${IMG}}},
  "collection": collection->{title, "slug": slug.current}
`;
const productOrder = `order(coalesce(sortOrder, 999) asc, _createdAt desc)`;
const sImg = (img: any, fallback?: string): Img => ({
  src: imageUrl(img, 480),
  srcSet: imageSrcSet(img),
  large: imageUrl(img, 1600),
  lqip: img?.asset?.metadata?.lqip,
  pos: focus(img, fallback),
});
const sProduct = (p: any): Product => ({
  ...p,
  audience: p.audience ?? [],
  kidsFor: p.kidsFor ?? [],
  sizes: p.sizes ?? [],
  colours: (p.colours ?? [])
    .filter((c: any) => c?.images?.length)
    .map((c: any) => ({
      name: c.name,
      hex: c.hex,
      images: c.images.map((i: any) => sImg(i)),
    })),
});
const valid = (ps: Product[]) => ps.filter((p) => p.colours.length);
const sCollection = (c: any): Collection => ({
  slug: c.slug,
  title: c.title,
  subtitle: c.subtitle,
  description: c.description,
  swatch: sImg(c.swatch, "50% 50%"),
  count: c.count,
  products: c.products ? valid(c.products.map(sProduct)) : undefined,
});

// ---------- Sample catalogue ----------
type SeedP = (typeof catalogue.products)[number];
const seedImg = (file: string, pos = "50% 22%"): Img => {
  const small = `/seed/sm/${file.replace(/\.jpg$/, ".webp")}`;
  return {
    src: small,
    srcSet: `${small} 480w, /seed/${file} 1000w`,
    large: `/seed/${file}`,
    pos,
  };
};
const seedCols = [...catalogue.collections].sort((a, b) => a.order - b.order);
const seedProduct = (p: SeedP): Product => {
  const col = seedCols.find((c) => c.slug === p.collection)!;
  return {
    ...p,
    collection: { slug: col.slug, title: col.title },
    colours: p.colours.map((c) => ({
      ...c,
      images: c.images.map((f) => seedImg(f)),
    })),
  };
};
const seedCollection = (
  c: (typeof seedCols)[number],
  withProducts = false,
): Collection => {
  const ps = catalogue.products.filter((p) => p.collection === c.slug);
  return {
    slug: c.slug,
    title: c.title,
    subtitle: c.subtitle,
    description: c.description,
    swatch: seedImg(c.swatch, "50% 50%"),
    count: ps.length,
    products: withProducts ? ps.map(seedProduct) : undefined,
  };
};

// ---------- Public API ----------
const blankWindow = { image: { src: "", large: "", pos: "50% 20%" } };
const defaults: Settings = {
  currency: "AED",
  announcements: [],
  tagline: "A summer escape awaits.",
  heroTitle: "The art of Italian summer",
  windows: {
    women: blankWindow,
    men: blankWindow,
    kids: blankWindow,
    accessories: blankWindow,
  },
};

export const getSettings = cache(async (): Promise<Settings> => {
  if (!isSanityConfigured) {
    const { windows, ...s } = catalogue.settings;
    const w = (k: Audience) => ({
      text: windows[k].text,
      image: seedImg(windows[k].image, "50% 18%"),
    });
    return {
      ...defaults,
      ...s,
      windows: {
        women: w("women"),
        men: w("men"),
        kids: w("kids"),
        accessories: w("accessories"),
      },
    };
  }
  const s = await sanity(
    `*[_id == "siteSettings"][0]{..., windows{women{text, image{${IMG}}}, men{text, image{${IMG}}}, kids{text, image{${IMG}}}, accessories{text, image{${IMG}}}}}`,
  );
  // No Accessories photo picked in the dashboard yet → borrow the first hat or accessory photo
  if (!s?.windows?.accessories?.image?.asset) {
    const has = "defined(colours[0].images[0].asset)";
    const img = await sanity(
      `coalesce(
          *[_type == "product" && type == "Hats" && ${has}] | order(_updatedAt desc)[0],
          *[_type == "product" && type in $acc && ${has}] | order(_updatedAt desc)[0]
        ).colours[0].images[0]{${IMG}}`,
      { acc: ACCESSORY_TYPES },
    ).catch(() => null); // a missing panel photo should never break the site
    if (img && s)
      s.windows = {
        ...(s.windows ?? {}),
        accessories: {
          text:
            s.windows?.accessories?.text ??
            "Jewellery, hats, bags and beach towels",
          image: img,
        },
      };
  }
  const w = (k: Audience) => ({
    text: s?.windows?.[k]?.text,
    image: sImg(s?.windows?.[k]?.image, "50% 20%"),
  });
  return {
    ...defaults,
    ...(s ?? {}),
    announcements: s?.announcements ?? [],
    windows: {
      women: w("women"),
      men: w("men"),
      kids: w("kids"),
      accessories: w("accessories"),
    },
  };
});

export const getCollections = cache(async (): Promise<Collection[]> => {
  if (!isSanityConfigured) return seedCols.map((c) => seedCollection(c));
  const rows = await sanity(
    `*[_type == "collection" && defined(slug.current)] | order(order asc){
      title, "slug": slug.current, subtitle, description, swatch{${IMG}},
      "count": count(*[_type == "product" && references(^._id)])
    }`,
  );
  return rows.map(sCollection);
});

export const getCollection = cache(
  async (slug: string): Promise<Collection | null> => {
    if (!isSanityConfigured) {
      const c = seedCols.find((x) => x.slug === slug);
      return c ? seedCollection(c, true) : null;
    }
    const c = await sanity(
      `*[_type == "collection" && slug.current == $slug][0]{
      title, "slug": slug.current, subtitle, description, swatch{${IMG}},
      "products": *[_type == "product" && references(^._id) && defined(slug.current)] | ${productOrder}{${productFields}}
    }`,
      { slug },
    );
    return c ? sCollection(c) : null;
  },
);

const isAcc = (type?: string | null) => ACCESSORY_TYPES.includes(type ?? "");
/** Seed-catalogue test: accessories by type; Women / Men / Kids are clothing only. */
const inSection = (
  p: { audience: string[]; type?: string | null },
  a: Audience,
) =>
  a === "accessories"
    ? isAcc(p.type)
    : p.audience.includes(label(a)) && !isAcc(p.type);
/** The same test in GROQ. */
const sectionFilter = (a: Audience) =>
  a === "accessories"
    ? "type in $acc"
    : "$label in audience && !(type in $acc)";

/** Everything for Women, Men, Kids or Accessories, across all collections. */
export const getAudienceProducts = cache(
  async (a: Audience): Promise<Product[]> => {
    if (!isSanityConfigured) {
      const order = seedCols.map((c) => c.slug);
      return catalogue.products
        .filter((p) => inSection(p, a))
        .sort(
          (x, y) =>
            order.indexOf(x.collection) - order.indexOf(y.collection) ||
            x.sortOrder - y.sortOrder,
        )
        .map(seedProduct);
    }
    const rows = await sanity(
      `*[_type == "product" && ${sectionFilter(a)} && defined(slug.current)] | order(collection->order asc, coalesce(sortOrder, 999) asc){${productFields}}`,
      { label: label(a), acc: ACCESSORY_TYPES },
    );
    return valid(rows.map(sProduct));
  },
);

/** Number of pieces in each section. */
export const getAudienceCounts = cache(
  async (): Promise<Record<Audience, number>> => {
    if (!isSanityConfigured) {
      const n = (a: Audience) =>
        catalogue.products.filter((p) => inSection(p, a)).length;
      return {
        women: n("women"),
        men: n("men"),
        kids: n("kids"),
        accessories: n("accessories"),
      };
    }
    return sanity(
      `{${AUDIENCES.map((a) => `"${a.slug}": count(*[_type == "product" && ${sectionFilter(a.slug).replace("$label", `"${a.label}"`)}])`).join(", ")}}`,
      { acc: ACCESSORY_TYPES },
    );
  },
);

/** Pieces ticked "New / featured" in the dashboard. */
export const getFeatured = cache(async (limit = 10): Promise<Product[]> => {
  if (!isSanityConfigured)
    return [...catalogue.products]
      .filter((p) => p.featured)
      .sort((a, b) => b.sortOrder - a.sortOrder)
      .slice(0, limit)
      .map(seedProduct);
  const rows = await sanity(
    `*[_type == "product" && featured == true && defined(slug.current)] | order(_updatedAt desc)[0...$limit]{${productFields}}`,
    { limit },
  );
  return valid(rows.map(sProduct));
});

export const getProduct = cache(
  async (slug: string): Promise<Product | null> => {
    if (!isSanityConfigured) {
      const p = catalogue.products.find((x) => x.slug === slug);
      return p ? seedProduct(p) : null;
    }
    const p = await sanity(
      `*[_type == "product" && slug.current == $slug][0]{${productFields}}`,
      { slug },
    );
    return p ? sProduct(p) : null;
  },
);

export const getProductSlugs = async (): Promise<string[]> => {
  if (!isSanityConfigured) return catalogue.products.map((p) => p.slug);
  return sanity(`*[_type == "product" && defined(slug.current)].slug.current`);
};
