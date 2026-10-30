import { onBeforeUnmount, watch } from 'vue'
import { gsap } from 'gsap'
import { CABLE_MOTION, DISCOVERIES, type DiscoveryId } from '../data/sceneDiscoveries'

/** Transitions lumineuses finies et chute unique du câble ; aucune boucle de rendu au repos. */
export function useDiscoveryMotion(
  activated: () => readonly DiscoveryId[],
  reducedMotion: () => boolean,
  interactive: () => boolean,
  update: (id: DiscoveryId, progress: number, enabled?: boolean) => void,
  invalidate: () => void,
) {
  let cableDropped = false
  const running = new Map<DiscoveryId, gsap.core.Tween>()
  function finish() {
    for (const [id, tween] of running) {
      tween.kill()
      update(id, 1)
    }
    running.clear()
    invalidate()
  }
  watch(activated, (ids, previous) => {
    for (const { id } of DISCOVERIES) {
      const enabled = ids.includes(id)
      if (enabled === (previous?.includes(id) ?? false)) continue
      if (!enabled) {
        if (id === 'cable') continue
        running.get(id)?.kill()
        running.delete(id)
        update(id, 0, false)
        invalidate()
        continue
      }
      if (id === 'cable') {
        if (cableDropped) continue
        cableDropped = true
      }
      if (reducedMotion() || !interactive() || (id === 'beacon' && !previous)) {
        update(id, 1)
        invalidate()
        continue
      }
      const state = { progress: 0 }
      const tween = gsap.to(state, {
        progress: 1, duration: id === 'cable' ? CABLE_MOTION.duration : 1.6, ease: 'none',
        onUpdate: () => { update(id, state.progress); invalidate() },
        onComplete: () => { running.delete(id); update(id, 1); invalidate() },
      })
      running.set(id, tween)
    }
  }, { immediate: true })
  watch([reducedMotion, interactive], ([reduced, enabled]) => {
    if (reduced || !enabled) finish()
  })
  onBeforeUnmount(() => {
    running.forEach(tween => tween.kill())
    running.clear()
  })
}
