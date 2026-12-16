import {imgAt, imgSrcSet} from '@/lib/img'
import type {Img} from '@/lib/types'

/**
 * Responsive photo: the browser downloads only the size it needs (srcSet + sizes),
 * shows a placeholder while loading (blurred copy or main colour), and decodes off the main thread.
 */
export default function Pic({
  img,
  alt,
  sizes,
  className = '',
  pos,
  priority = false,
  large = false,
}: {
  img: Img
  alt: string
  sizes: string
  className?: string
  pos?: string
  priority?: boolean
  /** fallback address for browsers without srcSet: large instead of card size */
  large?: boolean
}) {
  const src = imgAt(img, large ? 1280 : 480)
  // no photo uploaded yet: a plain tinted box instead of an <img src=""> (which makes browsers re-request the page)
  if (!src) return <span role="img" aria-label={alt || undefined} className={`block bg-[#eef0f2] ${className}`} />
  const srcSet = imgSrcSet(img)
  const position = pos ?? img.pos
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      className={className}
      style={{
        objectPosition: position,
        ...(img.lqip
          ? {backgroundImage: `url(${img.lqip})`, backgroundSize: 'cover', backgroundPosition: position}
          : img.bg
            ? {backgroundColor: img.bg}
            : {}),
      }}
    />
  )
}
