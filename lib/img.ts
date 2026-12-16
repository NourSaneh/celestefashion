import type {Img} from './types'

/**
 * Turning a compact Img into addresses. Sanity's CDN resizes on the fly, so any width works;
 * sample-catalogue photos come in two fixed sizes.
 */
export const IMAGE_WIDTHS = [320, 480, 640, 960, 1280, 1600]

/** The address of a photo at (about) a given width. */
export function imgAt(img: Img, width: number): string {
  if (img.base) return `${img.base}&w=${width}`
  return width <= 480 && img.small ? img.small : (img.file ?? img.small ?? '')
}

/** Every size, for <img srcSet>, so the browser downloads only the one it needs. */
export function imgSrcSet(img: Img): string | undefined {
  if (img.base) return IMAGE_WIDTHS.map((w) => `${imgAt(img, w)} ${w}w`).join(', ')
  if (img.small && img.file) return `${img.small} 480w, ${img.file} 1000w`
  return undefined
}

/** A large version, for sharing previews (Open Graph). */
export const imgLarge = (img: Img) => imgAt(img, 1600)
