import { computed, ref, watch } from 'vue'
import { useTresContext } from '@tresjs/core'

/** Retour visuel partagé entre les trois objets ; Vue supprime la surveillance au démontage. */
export function useSceneHighlight(focused: () => boolean, onHover: (value: boolean) => void, enabled: () => boolean) {
  const hovered = ref(false)
  const highlighted = computed(() => enabled() && (hovered.value || focused()))
  const { renderer } = useTresContext()
  watch(highlighted, () => renderer.invalidate(), { flush: 'post' })
  function setHover(value: boolean) {
    hovered.value = enabled() && value
    onHover(hovered.value)
  }
  watch(enabled, (interactive) => { if (!interactive) setHover(false) }, { immediate: true })
  return { highlighted, setHover }
}
