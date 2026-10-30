<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import SceneViewport from './components/scene/SceneViewport.vue'
import PortfolioNav from './components/ui/PortfolioNav.vue'
import ContentPanel from './components/ui/ContentPanel.vue'
import SceneCallouts from './components/ui/SceneCallouts.vue'
import MobileExplorer from './components/ui/MobileExplorer.vue'
import AudioPlayer from './components/ui/AudioPlayer.vue'
import DiscoveryControls from './components/ui/DiscoveryControls.vue'
import type { DiscoveryId } from './data/sceneDiscoveries'
import { usePortfolioNavigation } from './composables/usePortfolioNavigation'

import type { TerminalSection } from './data/portfolio'
function openTerminal(section: TerminalSection = 'projects', event?: MouseEvent) {
  openProjects(event?.currentTarget as HTMLElement | undefined, section)
}
function exploreTerminal(section: TerminalSection, event?: MouseEvent) {
  if (sceneFailed.value) { openTerminal(section, event); return }
  exploreSection(section, event?.currentTarget as HTMLElement | undefined)
}
const sceneFailed = ref(false)
const activatedDiscoveries = ref<DiscoveryId[]>(['beacon'])
function discover(id: DiscoveryId) {
  if (activeSection.value !== 'overview' || audioOpen.value || sceneFailed.value) return
  const activated = activatedDiscoveries.value.includes(id)
  if (id === 'cable' && activated) return
  activatedDiscoveries.value = activated ? activatedDiscoveries.value.filter(item => item !== id) : [...activatedDiscoveries.value, id]
}
const terminalHovered = ref(false)
const audioOpen = ref(false)
const audioHovered = ref(false)
const audioAnchor = ref<[number, number]>([0.08, 0.36])
const projectAnchor = ref<[number, number] | null>(null)
function anchorStyle(point: [number, number]) {
  return { left: `clamp(48px, ${point[0] * 100}%, calc(100% - 48px))`, top: `clamp(110px, calc(${point[1] * 100}% - 34px), calc(100% - 120px))`, transform: 'translate(-50%, -100%)' }
}
const audioStyle = computed(() => anchorStyle(audioAnchor.value))
let audioOpener: HTMLElement | null = null
const { activeSection, terminalFocused, focusedSection, focusSection, reducedMotion, compact, selectedLocation, sceneSection, exploreSection, resetSceneView, openProjects, closeProjects } = usePortfolioNavigation()
const projectStyle = computed(() => !compact.value && !sceneFailed.value && projectAnchor.value ? anchorStyle(projectAnchor.value) : undefined)
watch(activeSection, () => { terminalHovered.value = false; audioOpen.value = false; audioHovered.value = false })
function openAudio(event?: MouseEvent) {
  if (activeSection.value !== 'overview') return
  audioOpener = event?.currentTarget as HTMLElement | null ?? document.getElementById('audio-access')
  audioHovered.value = false
  audioOpen.value = true
}
async function closeAudio() {
  audioOpen.value = false
  audioHovered.value = false
  await nextTick()
  if (activeSection.value !== 'overview') return
  const target = compact.value ? document.querySelector<HTMLElement>('.identity') : audioOpener
  if (target?.isConnected) target.focus({ preventScroll: true })
}
function openFromEvent(event: MouseEvent) {
  openProjects(event.currentTarget as HTMLElement)
}
</script>

<template>
  <button class="skip-link" type="button" @click="openFromEvent">Accéder aux projets</button>
  <header :class="{ 'header--exploration': compact && !sceneFailed }">
    <a class="identity" href="#overview">NODE_07<span>Développeur freelance · Vue / Node</span></a>
    <PortfolioNav @projects="openFromEvent" @highlight="focusSection($event ? 'projects' : null)" @activate="openTerminal" @focus-terminal="focusSection" />
  </header>
  <main>
    <section id="overview" class="hero" :class="{ 'hero--exploration': compact && !sceneFailed }" aria-labelledby="scene-title">
      <SceneViewport :class="{ 'terminal-hovered': terminalHovered || audioHovered }" :section="activeSection" :view="sceneSection" :reduced-motion="reducedMotion" :terminal-focused="terminalFocused" :focused-section="focusedSection" :audio-open="audioOpen" :discoveries="activatedDiscoveries" @discover="discover" @activate="exploreTerminal" @hover="terminalHovered = $event" @audio="openAudio" @audio-hover="audioHovered = $event" @audio-anchor="audioAnchor = $event" @project-anchor="projectAnchor = $event" @unavailable="sceneFailed = true" />
      <DiscoveryControls v-if="!sceneFailed" v-show="activeSection === 'overview' && !audioOpen" :activated="activatedDiscoveries" @discover="discover" />
      <button v-show="!compact && activeSection === 'overview'" id="audio-access" class="audio-access" :style="audioStyle" type="button" aria-haspopup="dialog" @click="openAudio">AUDIO <span aria-hidden="true">↗</span></button>
      <SceneCallouts v-show="activeSection === 'overview' && (!compact || sceneFailed)" :projects-style="projectStyle" @activate="openTerminal" @highlight="focusSection" />
      <MobileExplorer v-if="compact && !sceneFailed" v-show="activeSection === 'overview'" :selected="selectedLocation" @select="exploreSection" @overview="resetSceneView" @consult="openTerminal" />
      <div class="hero-copy">
        <p class="eyebrow">Secteur 07 / Structure suspendue</p>
        <h1 id="scene-title">Développement web<br />& expériences interactives.</h1>
      </div>
      <p v-if="sceneFailed" class="scene-fallback" role="status">La scène 3D est indisponible. Les projets, compétences et contacts restent accessibles depuis le menu.</p>
      <p class="scene-caption">Terminal 01</p>
    </section>
  </main>
  <ContentPanel :open="activeSection !== 'overview'" :section="activeSection === 'overview' ? 'projects' : activeSection" @close="closeProjects" />
  <AudioPlayer :open="audioOpen" @close="closeAudio" />
</template>
