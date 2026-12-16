import type {Img} from '@/lib/types'

/**
 * Responsive photo: the browser downloads only the size it needs (srcSet + sizes),
 * shows a blurred preview while loading, and decodes off the main thread.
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
  large?: boolean
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={large ? img.large : img.src}
      srcSet={img.srcSet || undefined}
      sizes={img.srcSet ? sizes : undefined}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      className={className}
      style={{
        objectPosition: pos ?? img.pos,
        ...(img.lqip ? {backgroundImage: `url(${img.lqip})`, backgroundSize: 'cover', backgroundPosition: pos ?? img.pos} : {}),
      }}
    />
  )
}
