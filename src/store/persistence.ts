import { imageCache } from './images'
import { demoKey, saveKey, type LoadedGame } from './migration'
import type { Game } from '../types/game'

export const blockedMessage = 'Saving is paused. Browser storage or the original save is unavailable. Export your progress before closing.'
export const conflictMessage = 'Another tab changed this save. Export your current progress, then reload to use the other tab’s version.'

export function gameWriter(loaded: LoadedGame, warn: (message: string) => void) {
  const key = loaded.game.demo ? demoKey : saveKey
  let last = loaded.original
  let current = loaded.game
  let pending: ReturnType<typeof setTimeout> | undefined
  let dirty = false
  let waitingForSetup = !!loaded.welcome
  const images = imageCache(() => {
    // A proof upload that finishes after a reset must not restore the old profile.
    if (waitingForSetup) return
    dirty = true
    flush()
  })
  function flush() {
    clearTimeout(pending)
    if (!dirty) return
    if (loaded.blocked) return warn(blockedMessage)
    try {
      if (localStorage.getItem(key) !== last) return warn(conflictMessage)
      const encoded = JSON.stringify(images(current))
      if (encoded !== last) localStorage.setItem(key, encoded)
      last = encoded
      dirty = false
      warn('')
    } catch {
      warn('Progress isn’t saved. Browser storage is full or unavailable. Export your progress before closing.')
    }
  }
  function schedule(game: Game, immediate = false) {
    current = game
    waitingForSetup = false
    dirty = true
    clearTimeout(pending)
    if (immediate) flush()
    else pending = setTimeout(flush, 300)
  }
  function attach() {
    const onVisibility = () => { if (document.visibilityState === 'hidden') flush() }
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }
  function resetPersonal() {
    flush()
    if (dirty || loaded.blocked || key !== saveKey) return false
    try {
      if (localStorage.getItem(key) !== last) { warn(conflictMessage); return false }
      const marker = JSON.stringify({ welcome: true })
      localStorage.setItem(key, marker)
      last = marker
      waitingForSetup = true
      return true
    } catch {
      warn(blockedMessage)
      return false
    }
  }
  return { schedule, flush, attach, resetPersonal }
}
