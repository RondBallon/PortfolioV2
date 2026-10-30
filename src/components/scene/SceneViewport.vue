<script setup lang="ts">
import { defineAsyncComponent, onErrorCaptured, ref } from 'vue'
import type { PortfolioSection } from '../../composables/usePortfolioNavigation'
import type { TerminalSection } from '../../data/portfolio'
import { useMediaQuery } from '../../composables/useMediaQuery'
import type { DiscoveryId } from '../../data/sceneDiscoveries'

defineProps<{ section: PortfolioSection; view?: PortfolioSection; reducedMotion: boolean; terminalFocused: boolean; focusedSection: TerminalSection | null; audioOpen?: boolean; discoveries?: readonly DiscoveryId[] }>()
const emit = defineEmits<{ discover: [id: DiscoveryId]; activate: [section: TerminalSection]; hover: [value: boolean]; unavailable: []; audio: []; audioHover: [value: boolean]; audioAnchor: [position: [number, number]]; projectAnchor: [position: [number, number]] }>()
const WorkshopScene = defineAsyncComponent(() => import('./WorkshopScene.vue'))
const compact = useMediaQuery('(max-width: 700px)')
const failed = ref(false)
function unavailable() {
  if (failed.value) return
  failed.value = true
  emit('hover', false)
  emit('audioHover', false)
  emit('unavailable')
}
// Cette frontière d'erreur ne gère que la scène décorative, jamais les erreurs de la console.
onErrorCaptured(() => { unavailable(); return false })
</script>

<template>
  <div class="scene" aria-hidden="true" @webglcontextlost.capture.prevent="unavailable">
    <WorkshopScene v-if="!failed" :section="section" :view="view" :reduced-motion="reducedMotion" :terminal-focused="terminalFocused" :focused-section="focusedSection" :compact="compact" :audio-open="audioOpen" :discoveries="discoveries" @discover="emit('discover', $event)" @activate="emit('activate', $event)" @hover="emit('hover', $event)" @audio="emit('audio')" @audio-hover="emit('audioHover', $event)" @audio-anchor="emit('audioAnchor', $event)" @project-anchor="emit('projectAnchor', $event)" @unavailable="unavailable" />
  </div>
</template>
