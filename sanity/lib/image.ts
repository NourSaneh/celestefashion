import {createImageUrlBuilder} from '@sanity/image-url'
import {dataset, projectId} from '../env'

const builder = createImageUrlBuilder({projectId, dataset})

type SanityImage = {asset?: {_ref?: string; _id?: string; metadata?: {lqip?: string}}; hotspot?: {x: number; y: number}; crop?: object}

/** Sanity's image CDN resizes on the fly and serves WebP/AVIF to browsers that support them. */
export const imageUrl = (img: SanityImage | undefined, width: number) =>
  img?.asset ? builder.image(img).width(width).fit('max').auto('format').quality(75).url() : ''

const WIDTHS = [320, 480, 640, 960, 1280, 1600]
export const imageSrcSet = (img: SanityImage | undefined) => (img?.asset ? WIDTHS.map((w) => `${imageUrl(img, w)} ${w}w`).join(', ') : '')

/** CSS object-position from the hotspot editors set in the dashboard. */
export const focus = (img: SanityImage | undefined, fallback = '50% 25%') =>
  img?.hotspot ? `${Math.round(img.hotspot.x * 100)}% ${Math.round(img.hotspot.y * 100)}%` : fallback
