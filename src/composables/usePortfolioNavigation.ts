import { computed, nextTick, ref, watch } from 'vue'

import { useMediaQuery } from './useMediaQuery'
import type { TerminalSection } from '../data/portfolio'
export type PortfolioSection = 'overview' | TerminalSection

export function usePortfolioNavigation() {
  const activeSection = ref<PortfolioSection>('overview')
  const terminalFocused = ref(false)
  const focusedSection = ref<TerminalSection | null>(null)
  let restoringFocus = false
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const compact = useMediaQuery('(max-width: 700px)')
  const selectedLocation = ref<TerminalSection | null>(null)
  const sceneSection = computed(() => activeSection.value !== 'overview' ? activeSection.value : compact.value ? selectedLocation.value ?? 'overview' : 'overview')
  let opener: HTMLElement | null = null

  function exploreSection(section: TerminalSection, trigger?: HTMLElement) {
    if (!compact.value) { openProjects(trigger, section); return }
    selectedLocation.value = section
    focusSection(null)
  }
  function resetSceneView() {
    selectedLocation.value = null
    focusSection(null)
  }
  watch(compact, value => {
    if (value) return
    resetSceneView()
    if (opener?.id === 'mobile-consult') opener = document.querySelector('#nav-' + activeSection.value)
  })

  function openProjects(trigger?: HTMLElement, section: TerminalSection = 'projects') {
    if (activeSection.value === section) return
    opener = trigger ?? document.querySelector<HTMLButtonElement>(section === 'projects' ? '#terminal-projects' : '#nav-' + section)
    activeSection.value = section
    focusSection(null)
  }

  function focusSection(section: TerminalSection | null) {
    // Restituer le focus DOM après fermeture ne doit pas simuler une nouvelle interaction avec la scène.
    if (restoringFocus) return
    focusedSection.value = section
    terminalFocused.value = section === 'projects'
  }

  async function closeProjects() {
    focusSection(null)
    restoringFocus = true
    activeSection.value = 'overview'
    try {
      // Inclut la restitution automatique du focus par le dialogue natif pendant ce cycle.
      await nextTick()
      if (activeSection.value === 'overview' && opener?.isConnected) opener.focus({ preventScroll: true })
    } finally { restoringFocus = false }
  }

  return { activeSection, terminalFocused, focusedSection, focusSection, reducedMotion, compact, selectedLocation, sceneSection, exploreSection, resetSceneView, openProjects, closeProjects }
}
