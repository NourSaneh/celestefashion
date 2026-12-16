'use client'
import {useEffect, useRef, useState} from 'react'
import {imgAt, imgSrcSet} from '@/lib/img'
import type {Img} from '@/lib/types'

/**
 * Downloads and decodes a photo at the size the page will show it, so swapping to it is instant.
 * Results are remembered: warming the same photo twice costs nothing.
 */
const ready = new Map<string, Promise<void>>()
export function loadImage(img: Img, sizes: string): Promise<void> {
  const key = (img.base ?? img.file ?? img.small ?? '') + '|' + sizes
  let p = ready.get(key)
  if (!p) {
    const el = new Image()
    const srcSet = imgSrcSet(img)
    if (srcSet) {
      el.sizes = sizes
      el.srcset = srcSet
    }
    el.src = imgAt(img, 480)
    p = el.decode().catch(() => {}) // a failed download still lets the swap go ahead
    ready.set(key, p)
  }
  return p
}

/**
 * The photo to show for `wanted`: keeps showing the current photo until the new one has loaded,
 * so switching colours never flashes a placeholder. Gives up waiting after 2.5s on very slow connections.
 */
export function useLoadedImage(wanted: Img, sizes: string): Img {
  const [shown, setShown] = useState(wanted)
  const latest = useRef(wanted)
  useEffect(() => {
    latest.current = wanted
    if (wanted === shown) return
    let done = false
    const swap = () => {
      if (!done && latest.current === wanted) setShown(wanted)
      done = true
    }
    loadImage(wanted, sizes).then(swap)
    const t = setTimeout(swap, 2500)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted, sizes])
  return shown
}

/** The same photo without a loading placeholder: for photos layered over another one (hover images). */
export const noPlaceholder = (img: Img): Img => ({...img, bg: undefined, lqip: undefined})
