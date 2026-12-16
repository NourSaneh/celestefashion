'use client'
import {useEffect, useRef, useState} from 'react'

const KEY = 'celeste-intro'

/**
 * The shutter-window entrance: a Ligurian window over the harbour. Clicking
 * unlatches and swings the shutters, then the camera pushes through the window
 * into the homepage. Plays once per browser session; Esc or "Skip" jumps ahead.
 */
export default function Intro({tagline}: {tagline: string}) {
  const root = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const opening = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [state, setState] = useState<'idle' | 'gone'>('idle')
  const [sound, setSound] = useState(true)
  const soundRef = useRef(true)
  const acRef = useRef<AudioContext | null>(null)
  const done = useRef(false)

  // ---------- once per session ----------
  useEffect(() => {
    let seen = false
    try {
      seen = sessionStorage.getItem(KEY) === '1' && !location.search.includes('intro')
      const s = localStorage.getItem('celeste-sound')
      if (s === 'off') {
        setSound(false)
        soundRef.current = false
      }
    } catch {}
    if (seen) return finish(true)
    document.body.classList.add('locked')
    document.getElementById('openBtn')?.focus({preventScroll: true})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const reduce = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

  function finish(instant = false) {
    done.current = true
    document.body.classList.remove('locked')
    document.body.classList.add('ready')
    setState('gone')
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {}
    if (instant && root.current) root.current.classList.add('unlatch', 'open')
  }

  // ---------- sound (made in the browser, no files) ----------
  function actx() {
    if (!soundRef.current) return null
    try {
      const AC = window.AudioContext || (window as any).webkitAudioContext
      acRef.current = acRef.current || new AC()
      if (acRef.current.state === 'suspended') acRef.current.resume()
      return acRef.current
    } catch {
      return null
    }
  }
  function noiseBuf(a: AudioContext, sec: number) {
    const b = a.createBuffer(1, a.sampleRate * sec, a.sampleRate)
    const d = b.getChannelData(0)
    let l = 0
    for (let i = 0; i < d.length; i++) {
      l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02
      d[i] = l * 3.5
    }
    return b
  }
  function sfxLatch() {
    const a = actx()
    if (!a) return
    const t = a.currentTime
    const n = a.createBufferSource()
    n.buffer = noiseBuf(a, 0.2)
    const bp = a.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 2600
    bp.Q.value = 3
    const g = a.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09)
    n.connect(bp).connect(g).connect(a.destination)
    n.start(t)
    n.stop(t + 0.2)
    const o = a.createOscillator()
    const og = a.createGain()
    o.frequency.setValueAtTime(180, t)
    o.frequency.exponentialRampToValueAtTime(70, t + 0.12)
    og.gain.setValueAtTime(0.25, t)
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.16)
    o.connect(og).connect(a.destination)
    o.start(t)
    o.stop(t + 0.2)
  }
  function sfxSea() {
    const a = actx()
    if (!a) return
    const t = a.currentTime
    const end = t + 8.5
    const n = a.createBufferSource()
    n.buffer = noiseBuf(a, 4)
    n.loop = true
    const lp = a.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 650
    lp.Q.value = 0.6
    const sw = a.createGain()
    sw.gain.value = 0.6
    const lfo = a.createOscillator()
    lfo.frequency.value = 0.16
    const ld = a.createGain()
    ld.gain.value = 420
    const la = a.createGain()
    la.gain.value = 0.4
    lfo.connect(ld).connect(lp.frequency)
    lfo.connect(la).connect(sw.gain)
    const hp = a.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 2800
    const hg = a.createGain()
    hg.gain.value = 0.05
    const m = a.createGain()
    m.gain.setValueAtTime(0.0001, t)
    m.gain.exponentialRampToValueAtTime(0.32, t + 1.8)
    m.gain.setValueAtTime(0.32, t + 4.4)
    m.gain.exponentialRampToValueAtTime(0.0001, end)
    n.connect(lp).connect(sw).connect(m)
    n.connect(hp).connect(hg).connect(m)
    m.connect(a.destination)
    n.start(t)
    lfo.start(t)
    n.stop(end + 0.1)
    lfo.stop(end + 0.1)
  }

  // ---------- open ----------
  function open() {
    const el = root.current
    if (!el || el.classList.contains('unlatch')) return
    el.style.setProperty('--px', '0')
    el.style.setProperty('--py', '0')
    el.classList.add('unlatch')
    sfxLatch()
    setTimeout(sfxSea, reduce() ? 0 : 380)
    setTimeout(() => {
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
    }, reduce() ? 0 : 420)
    setTimeout(() => finish(), reduce() ? 50 : 4400)
  }
  function skip() {
    root.current?.classList.add('unlatch', 'open')
    finish()
  }

  // ---------- keyboard, parallax, dust and petals ----------
  useEffect(() => {
    if (state === 'gone') return
    const el = root.current!
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !done.current && skip()
    addEventListener('keydown', onKey)

    let mx = 0,
      my = 0,
      pq = 0
    const onMove = (e: PointerEvent) => {
      if (reduce() || el.classList.contains('unlatch')) return
      const x = (e.clientX / innerWidth - 0.5) * 2
      const y = (e.clientY / innerHeight - 0.5) * 2
      cancelAnimationFrame(pq)
      pq = requestAnimationFrame(() => {
        el.style.setProperty('--px', x.toFixed(3))
        el.style.setProperty('--py', y.toFixed(3))
        mx = x
        my = y
      })
    }
    el.addEventListener('pointermove', onMove)

    const cv = canvas.current!
    const cx = cv.getContext('2d')!
    let raf = 0,
      cw = 0,
      ch = 0,
      last = 0
    type Mote = {x: number; y: number; r: number; vx: number; vy: number; p: number; z: number}
    type Petal = {x: number; y: number; s: number; a: number; va: number; vy: number; vx: number; p: number; c: number}
    let motes: Mote[] = [],
      petals: Petal[] = []
    const pc = [
      ['#e46aa4', '#b8336f'],
      ['#d94f91', '#9e2a60'],
      ['#f08bbb', '#c2477f'],
    ]
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2)
      cw = innerWidth
      ch = innerHeight
      cv.width = cw * d
      cv.height = ch * d
      cx.setTransform(d, 0, 0, d, 0, 0)
    }
    const R = Math.random
    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000)
      last = t
      cx.clearRect(0, 0, cw, ch)
      for (const m of motes) {
        m.x += m.vx * dt
        m.y += m.vy * dt
        m.p += dt * 1.4
        if (m.y < -10) {
          m.y = ch + 10
          m.x = R() * cw
        }
        if (m.x > cw + 10) m.x = -10
        const a = 0.25 + 0.35 * Math.sin(m.p) ** 2
        cx.fillStyle = `rgba(255,232,190,${a * m.z * 0.7})`
        cx.beginPath()
        cx.arc(m.x - mx * 14 * m.z, m.y - my * 10 * m.z, m.r * m.z, 0, 6.283)
        cx.fill()
      }
      for (const q of petals) {
        q.p += dt * 1.7
        q.a += q.va * dt
        q.y += q.vy * dt
        q.x += (q.vx + Math.sin(q.p) * 22) * dt
        if (q.y > ch + 30 || q.x > cw + 40) {
          q.y = -30
          q.x = R() * cw * 0.8
        }
        cx.save()
        cx.translate(q.x - mx * 30, q.y - my * 18)
        cx.rotate(q.a)
        cx.scale(1, 0.55 + 0.45 * Math.cos(q.p * 1.3))
        const g = cx.createLinearGradient(-q.s, 0, q.s, 0)
        g.addColorStop(0, pc[q.c][0])
        g.addColorStop(1, pc[q.c][1])
        cx.fillStyle = g
        cx.globalAlpha = 0.9
        cx.beginPath()
        cx.moveTo(-q.s, 0)
        cx.quadraticCurveTo(0, -q.s * 0.8, q.s, 0)
        cx.quadraticCurveTo(0, q.s * 0.8, -q.s, 0)
        cx.fill()
        cx.restore()
      }
      raf = requestAnimationFrame(frame)
    }
    if (!reduce()) {
      size()
      motes = Array.from({length: Math.round(Math.min(90, cw / 14))}, () => ({x: R() * cw, y: R() * ch, r: 0.6 + R() * 1.8, vx: (R() - 0.3) * 6, vy: -3 - R() * 7, p: R() * 6.3, z: 0.4 + R()}))
      petals = Array.from({length: cw < 600 ? 5 : 9}, (_, i) => ({x: R() * cw, y: -40 - R() * ch, s: 7 + R() * 7, a: R() * 6.3, va: (R() - 0.5) * 1.6, vy: 16 + R() * 18, vx: 8 + R() * 14, p: R() * 6.3, c: i % 3}))
      raf = requestAnimationFrame(frame)
      addEventListener('resize', size)
    }
    return () => {
      removeEventListener('keydown', onKey)
      el.removeEventListener('pointermove', onMove)
      removeEventListener('resize', size)
      cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

  const toggleSound = () => {
    const v = !sound
    setSound(v)
    soundRef.current = v
    try {
      localStorage.setItem('celeste-sound', v ? 'on' : 'off')
    } catch {}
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
