import {createImageUrlBuilder} from '@sanity/image-url'
import {dataset, projectId} from '../env'

const builder = createImageUrlBuilder({projectId, dataset})

type SanityImage = {asset?: {_ref?: string}; hotspot?: {x: number; y: number}; alt?: string}

export const imageUrl = (img: SanityImage | undefined, width: number) =>
  img?.asset ? builder.image(img).width(width).fit('max').auto('format').quality(80).url() : ''

/** CSS object-position from the hotspot editors set in the dashboard. */
export const focus = (img: SanityImage | undefined, fallback = '50% 25%') =>
  img?.hotspot ? `${Math.round(img.hotspot.x * 100)}% ${Math.round(img.hotspot.y * 100)}%` : fallback
