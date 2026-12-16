'use client'
import Link from 'next/link'
import {useReveal} from './Reveal'
import type {Img} from '@/lib/types'

/** A small shutter window that swings open when it scrolls into view. Links to a collection. */
export default function ShutterWindow({
  href,
  img,
  label,
  delay = 0.3,
  fade = false,
  children,
}: {
  href: string
  img: Img
  label: string
  delay?: number
  fade?: boolean
  children?: React.ReactNode
}) {
  const ref = useReveal<HTMLAnchorElement>(0.3)
  return (
    <Link ref={ref} href={href} className={`cw group ${fade ? "rv" : ""}`} style={{'--d': `${delay}s`} as React.CSSProperties}>
      <div className="cwin">
        <div className="cframe">
          <div className="cvwrap">
            <div className="cview" style={{background: `url(${img.src}) ${img.pos}/cover no-repeat`}} />
          </div>
          <i className="leaf l">
            <i className="hinge a" />
            <i className="hinge b" />
            <i className="hinge c" />
          </i>
          <i className="leaf r">
            <i className="hinge a" />
            <i className="hinge b" />
            <i className="hinge c" />
          </i>
          <span className="tag">Open {label}</span>
        </div>
      </div>
      <div className="csill" />
      {children}
    </Link>
  )
}
