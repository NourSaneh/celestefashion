/**
 * Dust motes and falling bougainvillea petals drawn on the intro's <canvas>.
 * They drift with the mouse (parallax). Returns a function that stops the animation.
 */
export function startAir(canvas: HTMLCanvasElement, parallax: () => {x: number; y: number}) {
  const cx = canvas.getContext('2d')!
  const R = Math.random
  let raf = 0
  let cw = 0
  let ch = 0
  let last = 0

  type Mote = {x: number; y: number; r: number; vx: number; vy: number; p: number; z: number}
  type Petal = {x: number; y: number; s: number; a: number; va: number; vy: number; vx: number; p: number; c: number}
  const PETAL_COLOURS = [
    ['#e46aa4', '#b8336f'],
    ['#d94f91', '#9e2a60'],
    ['#f08bbb', '#c2477f'],
  ]

  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2)
    cw = innerWidth
    ch = innerHeight
    canvas.width = cw * d
    canvas.height = ch * d
    cx.setTransform(d, 0, 0, d, 0, 0)
  }
  size()

  // fewer particles on phones and low-power devices
  const lowPower = (navigator.hardwareConcurrency || 8) <= 4 || cw < 600
  const motes: Mote[] = Array.from({length: Math.round(Math.min(lowPower ? 40 : 90, cw / 14))}, () => ({
    x: R() * cw,
    y: R() * ch,
    r: 0.6 + R() * 1.8,
    vx: (R() - 0.3) * 6,
    vy: -3 - R() * 7,
    p: R() * 6.3,
    z: 0.4 + R(),
  }))
  const petals: Petal[] = Array.from({length: lowPower ? 5 : 9}, (_, i) => ({
    x: R() * cw,
    y: -40 - R() * ch,
    s: 7 + R() * 7,
    a: R() * 6.3,
    va: (R() - 0.5) * 1.6,
    vy: 16 + R() * 18,
    vx: 8 + R() * 14,
    p: R() * 6.3,
    c: i % 3,
  }))

  const frame = (t: number) => {
    const dt = Math.min(0.05, (t - (last || t)) / 1000)
    last = t
    const {x: mx, y: my} = parallax()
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
      cx.scale(1, 0.55 + 0.45 * Math.cos(q.p * 1.3)) // the petal turns as it falls
      const g = cx.createLinearGradient(-q.s, 0, q.s, 0)
      g.addColorStop(0, PETAL_COLOURS[q.c][0])
      g.addColorStop(1, PETAL_COLOURS[q.c][1])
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

  raf = requestAnimationFrame(frame)
  addEventListener('resize', size)
  return () => {
    cancelAnimationFrame(raf)
    removeEventListener('resize', size)
  }
}
