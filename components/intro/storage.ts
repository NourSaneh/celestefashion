/** Browser storage keys used by the intro. */
export const SOUND_KEY = 'celeste-sound' // localStorage: 'on' | 'off'
export const INTRO_SEEN_KEY = 'celeste-intro' // sessionStorage: '1' once the intro has played this visit

export function read(store: 'session' | 'local', key: string): string | null {
  try {
    return (store === 'session' ? sessionStorage : localStorage).getItem(key)
  } catch {
    return null // storage can be blocked (private mode, strict settings)
  }
}

export function write(store: 'session' | 'local', key: string, value: string) {
  try {
    ;(store === 'session' ? sessionStorage : localStorage).setItem(key, value)
  } catch {}
}
