'use client'
import {useEffect, useRef} from 'react'

/** Adds the `shown` class once the element scrolls into view (drives fades and shutter openings). */
export function useReveal<T extends HTMLElement>(threshold = 0.18) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) return void el.classList.add('shown')
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (el.classList.add('shown'), io.disconnect())), {
      threshold,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return ref
}

export default function Reveal({
  className = '',
  children,
  as: Tag = 'div',
}: {
  className?: string
  children: React.ReactNode
  as?: 'div' | 'figure' | 'section'
}) {
  const ref = useReveal<HTMLDivElement>()
  return (
    <Tag ref={ref as any} className={`rv ${className}`}>
      {children}
    </Tag>
  )
}
