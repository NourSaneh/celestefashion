'use client'
import {useEffect, useRef, useState} from 'react'
import {createIntroSound} from './sound'
import {INTRO_SEEN_KEY, SOUND_KEY, read, write} from './storage'

/** A full-screen clip shape with a rectangular hole (x1,y1)–(x2,y2), in px. Same number of points every time, so it animates. */
const hole = (x1: number, y1: number, x2: number, y2: number) => {
  const W = innerWidth * 3
  const H = innerHeight * 3
  const p = (x: number, y: number) => `${x.toFixed(1)}px ${y.toFixed(1)}px`
  return `polygon(evenodd, ${p(-W, -H)}, ${p(W, -H)}, ${p(W, H)}, ${p(-W, H)}, ${p(-W, -H)}, ${p(x1, y1)}, ${p(x2, y1)}, ${p(x2, y2)}, ${p(x1, y2)}, ${p(x1, y1)})`
}

/** Respect the visitor's "reduce motion" setting: no parallax or long animations. */
const reduceMotion = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * A Ligurian window over the harbour. Clicking unlatches and swings the shutters to reveal the real homepage
 * through the window, then the camera pushes through the window into it. Plays once per browser session; Esc or "Skip" jumps ahead.
 * The look and the opening sequence live in styles/intro.css (driven by the .unlatch / .open classes);
 * this component only handles timing and the mouse parallax.
 */
export default function IntroScene({tagline}: {tagline: string}) {
  const root = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const opening = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'idle' | 'gone'>('idle')
  const done = useRef(false)
  // sound: a latch click, then a soft wash of sea and wind as the shutters open (synthesised, no audio files).
  // Browsers only allow sound after a click, which is exactly when it plays. The visitor's choice is remembered.
  const [sound, setSound] = useState(true)
  const soundOn = useRef(true)
  const sfx = useRef(createIntroSound(() => soundOn.current))

  // ---------- once per session ----------
  useEffect(() => {
    const seen = read('session', INTRO_SEEN_KEY) === '1' && !location.search.includes('intro')
    if (seen) return finish(true)
    if (read('local', SOUND_KEY) === 'off') {
      setSound(false)
      soundOn.current = false
    }
    document.body.classList.add('locked')
    document.getElementById('openBtn')?.focus({preventScroll: true})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** Hand over to the homepage: unlock scrolling and start the hero animation (body.ready). */
  function finish(instant = false) {
    done.current = true
    document.body.classList.remove('locked')
    document.body.classList.add('ready')
    setState('gone')
    write('session', INTRO_SEEN_KEY, '1')
    if (instant && root.current) root.current.classList.add('unlatch', 'open')
  }

  // ---------- open: unlatch → swing the shutters → push through the window ----------
  function open() {
    const el = root.current
    if (!el || el.classList.contains('unlatch')) return
    const reduce = reduceMotion()
    el.style.setProperty('--px', '0')
    el.style.setProperty('--py', '0')
    el.classList.add('unlatch')
    sfx.current.latch()
    setTimeout(sfx.current.sea, reduce ? 0 : 380)
    setTimeout(
      () => {
        // zoom so the window opening fills the screen
        const r = opening.current!.getBoundingClientRect()
        const cx = r.left + r.width / 2
        const cy = r.top + r.height / 2
        const s = Math.max(innerWidth / r.width, innerHeight / r.height) * 1.04
        const sc = scene.current!.style
        sc.setProperty('--ox', cx + 'px')
        sc.setProperty('--oy', cy + 'px')
        sc.setProperty('--s', s.toFixed(3))
        sc.setProperty('--dx', innerWidth / 2 - cx + 'px')
        sc.setProperty('--dy', innerHeight / 2 - cy + 'px')
        // cut the window-shaped hole through the backdrop (a little larger than the opening: the frame hides the edge),
        // then let it grow to the opening's size after the zoom, in step with it
        const m = 10
        const b = back.current!
        b.style.setProperty('--hole', hole(r.left - m, r.top - m, r.right + m, r.bottom + m))
        void b.offsetWidth // apply the starting hole before the transition begins
        const w = (r.width / 2 + m) * s
        const h = (r.height / 2 + m) * s
        b.style.setProperty('--hole', hole(innerWidth / 2 - w, innerHeight / 2 - h, innerWidth / 2 + w, innerHeight / 2 + h))
        el.classList.add('open')
        // the homepage headline starts appearing while you look through the window
        document.body.classList.add('ready')
      },
      reduce ? 0 : 420,
    )
    setTimeout(() => finish(), reduce ? 50 : 4400)
  }

  const toggleSound = () => {
    const v = !sound
    setSound(v)
    soundOn.current = v
    write('local', SOUND_KEY, v ? 'on' : 'off')
  }

  function skip() {
    root.current?.classList.add('unlatch', 'open')
    finish()
  }

  // ---------- while showing: Esc to skip, mouse parallax ----------
  useEffect(() => {
    if (state === 'gone') return
    const el = root.current!
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !done.current && skip()
    addEventListener('keydown', onKey)

    let frame = 0
    const onMove = (e: PointerEvent) => {
      if (reduceMotion() || el.classList.contains('unlatch')) return
      const x = (e.clientX / innerWidth - 0.5) * 2
      const y = (e.clientY / innerHeight - 0.5) * 2
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--px', x.toFixed(3))
        el.style.setProperty('--py', y.toFixed(3))
      })
    }
    el.addEventListener('pointermove', onMove)

    return () => {
      removeEventListener('keydown', onKey)
      el.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

  return (
    <div id="intro" ref={root} role="dialog" aria-label="Welcome to Celeste" className={state === 'gone' ? 'unlatch open gone' : ''}>
      {/* everything behind the window. Once the shutters open, a hole is cut through it where the window is,
          so the real homepage underneath shows through, and the hole grows with the zoom until it fills the screen */}
      <div className="back" ref={back} aria-hidden="true">
        <div className="town" />
        <div className="vignette" />
        <div className="rays">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="glow" />
      </div>
      <div className="scene" ref={scene}>
        <p className="mark">
          CELESTE<small>FASHION · ITALIA</small>
        </p>
        <div className="tilt">
          <div className="facade">
            <div className="cornice" />
            <div className="cornice" />
            <div className="surround">
              <i className="key" aria-hidden="true" />
              <div className="opening" ref={opening}>
                <div className="leaf l" aria-hidden="true" onClick={open}>
                  <i className="hinge a" />
                  <i className="hinge b" />
                  <i className="hinge c" />
                  <i className="bolt" />
                </div>
                <div className="leaf r" aria-hidden="true" onClick={open}>
                  <i className="hinge a" />
                  <i className="hinge b" />
                  <i className="hinge c" />
                </div>
                <div className="bloom" />
              </div>
            </div>
            <div className="sill" />
            <div className="planter" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/intro/flowers.svg" alt="" />
            </div>
          </div>
        </div>
        <p className="line">{tagline}</p>
        <div className="acts">
          <button id="openBtn" type="button" onClick={open}>
            OPEN THE WINDOWS
          </button>
        </div>
      </div>
      <button id="snd" type="button" aria-pressed={sound} onClick={toggleSound}>
        <b aria-hidden="true">
          <i />
          <i />
          <i />
        </b>
        <span>{sound ? 'Sound on' : 'Sound off'}</span>
      </button>
      <button id="skip" type="button" onClick={skip}>
        Skip intro →
      </button>
    </div>
  )
}
