import {createImageUrlBuilder} from '@sanity/image-url'
import {dataset, projectId} from '../env'

const builder = createImageUrlBuilder({projectId, dataset})

type SanityImage = {asset?: {_ref?: string; _id?: string}; hotspot?: {x: number; y: number}; crop?: object}

/**
 * The CDN address of a photo without a width (lib/img.ts adds `&w=` for each size).
 * Sanity's CDN applies the dashboard crop, resizes on the fly and serves WebP/AVIF where supported.
 */
export const imageBase = (img: SanityImage | undefined) =>
  img?.asset ? builder.image(img).fit('max').auto('format').quality(75).url() : undefined

/** CSS object-position from the hotspot editors set in the dashboard. */
export const focus = (img: SanityImage | undefined, fallback = '50% 25%') =>
  img?.hotspot ? `${Math.round(img.hotspot.x * 100)}% ${Math.round(img.hotspot.y * 100)}%` : fallback
