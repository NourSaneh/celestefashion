'use client'
import {useEffect, useRef, useState} from 'react'
import {startAir} from './air'
import {createIntroSound} from './sound'
import {INTRO_SEEN_KEY, SOUND_KEY, read, write} from './storage'

/** Respect the visitor's "reduce motion" setting: no parallax, dust or long animations. */
const reduceMotion = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * A Ligurian window over the harbour. Clicking unlatches and swings the shutters, then the camera
 * pushes through the window into the homepage. Plays once per browser session; Esc or "Skip" jumps ahead.
 * The look and the opening sequence live in styles/intro.css (driven by the .unlatch / .open classes);
 * this component only handles timing, sound, parallax and the canvas.
 */
export default function IntroScene({tagline}: {tagline: string}) {
  const root = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const opening = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [state, setState] = useState<'idle' | 'gone'>('idle')
  const [sound, setSound] = useState(true)
  const soundOn = useRef(true)
  const sfx = useRef(createIntroSound(() => soundOn.current))
  const done = useRef(false)

  // ---------- once per session ----------
  useEffect(() => {
    if (read('local', SOUND_KEY) === 'off') {
      setSound(false)
      soundOn.current = false
    }
    const seen = read('session', INTRO_SEEN_KEY) === '1' && !location.search.includes('intro')
    if (seen) return finish(true)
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
        el.classList.add('open')
      },
      reduce ? 0 : 420,
    )
    setTimeout(() => finish(), reduce ? 50 : 4400)
  }

  function skip() {
    root.current?.classList.add('unlatch', 'open')
    finish()
  }

  // ---------- while showing: Esc to skip, mouse parallax, dust and petals ----------
  useEffect(() => {
    if (state === 'gone') return
    const el = root.current!
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !done.current && skip()
    addEventListener('keydown', onKey)

    const mouse = {x: 0, y: 0}
    let frame = 0
    const onMove = (e: PointerEvent) => {
      if (reduceMotion() || el.classList.contains('unlatch')) return
      const x = (e.clientX / innerWidth - 0.5) * 2
      const y = (e.clientY / innerHeight - 0.5) * 2
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--px', x.toFixed(3))
        el.style.setProperty('--py', y.toFixed(3))
        mouse.x = x
        mouse.y = y
      })
    }
    el.addEventListener('pointermove', onMove)

    // dust and petals start once the page has finished loading, so they don't compete with it
    let stopAir = () => {}
    let started = false
    const begin = () => {
      if (started || reduceMotion() || done.current) return
      started = true
      stopAir = startAir(canvas.current!, () => mouse)
    }
    const kick = () => setTimeout(begin, 600)
    if (document.readyState === 'complete') kick()
    else addEventListener('load', kick, {once: true})

    return () => {
      removeEventListener('keydown', onKey)
      el.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
      removeEventListener('load', kick)
      started = true
      stopAir()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

  const toggleSound = () => {
    const v = !sound
    setSound(v)
    soundOn.current = v
    write('local', SOUND_KEY, v ? 'on' : 'off')
  }

  return (
    <div id="intro" ref={root} role="dialog" aria-label="Welcome to Celeste" className={state === 'gone' ? 'unlatch open gone' : ''}>
      <div className="town" aria-hidden="true" />
      <div className="rays" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <canvas id="air" ref={canvas} aria-hidden="true" />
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
                <div className="vw">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/intro/view.webp" alt="View of Positano and the sea through an open window" fetchPriority="high" />
                </div>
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
              <img src="/intro/flowers.webp" alt="" />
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
      <button id="skip" type="button" onClick={skip}>
        Skip intro →
      </button>
      <button id="snd" type="button" aria-pressed={sound} onClick={toggleSound}>
        <b aria-hidden="true">
          <i />
          <i />
          <i />
        </b>
        <span>{sound ? 'Sound on' : 'Sound off'}</span>
      </button>
    </div>
  )
}
