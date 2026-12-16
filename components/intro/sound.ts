/**
 * The intro's sound effects, synthesised in the browser (no audio files):
 * a metal latch click, then a soft wash of waves.
 */
export function createIntroSound(isOn: () => boolean) {
  let ctx: AudioContext | null = null

  function audio() {
    if (!isOn()) return null
    try {
      const AC = window.AudioContext || (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext
      ctx = ctx || new AC()
      if (ctx.state === 'suspended') ctx.resume()
      return ctx
    } catch {
      return null
    }
  }

  /** Brown-ish noise, the raw material for both sounds. */
  function noise(a: AudioContext, seconds: number) {
    const b = a.createBuffer(1, a.sampleRate * seconds, a.sampleRate)
    const d = b.getChannelData(0)
    let l = 0
    for (let i = 0; i < d.length; i++) {
      l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02
      d[i] = l * 3.5
    }
    return b
  }

  function latch() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    // click
    const n = a.createBufferSource()
    n.buffer = noise(a, 0.2)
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
    // low thunk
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

  function sea() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    const end = t + 8.5
    const n = a.createBufferSource()
    n.buffer = noise(a, 4)
    n.loop = true
    // the swell: a slow LFO moves the filter and the volume
    const lp = a.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 650
    lp.Q.value = 0.6
    const swell = a.createGain()
    swell.gain.value = 0.6
    const lfo = a.createOscillator()
    lfo.frequency.value = 0.16
    const lfoToFilter = a.createGain()
    lfoToFilter.gain.value = 420
    const lfoToGain = a.createGain()
    lfoToGain.gain.value = 0.4
    lfo.connect(lfoToFilter).connect(lp.frequency)
    lfo.connect(lfoToGain).connect(swell.gain)
    // a little high hiss for foam
    const hp = a.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 2800
    const hiss = a.createGain()
    hiss.gain.value = 0.05
    // fade in, hold, fade out
    const master = a.createGain()
    master.gain.setValueAtTime(0.0001, t)
    master.gain.exponentialRampToValueAtTime(0.32, t + 1.8)
    master.gain.setValueAtTime(0.32, t + 4.4)
    master.gain.exponentialRampToValueAtTime(0.0001, end)
    n.connect(lp).connect(swell).connect(master)
    n.connect(hp).connect(hiss).connect(master)
    master.connect(a.destination)
    n.start(t)
    lfo.start(t)
    n.stop(end + 0.1)
    lfo.stop(end + 0.1)
  }

  return {latch, sea}
}
