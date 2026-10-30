<script setup lang="ts">
import { TresCanvas } from '@tresjs/core'
import IndustrialStructure from './IndustrialStructure.vue'
import CameraRig from './CameraRig.vue'
import TerminalObject from './TerminalObject.vue'
import SkillsPanel from './SkillsPanel.vue'
import UplinkMailbox from './UplinkMailbox.vue'
import WallSpeaker from './WallSpeaker.vue'
import SceneDiscoveries from './SceneDiscoveries.vue'
import type { DiscoveryId } from '../../data/sceneDiscoveries'

const sceneObjects = { projects: TerminalObject, skills: SkillsPanel, contact: UplinkMailbox }
import type { PortfolioSection } from '../../composables/usePortfolioNavigation'
import { TERMINALS, type TerminalSection } from '../../data/portfolio'
import { overviewView } from './sceneViews'
import CharacterSilhouette from './CharacterSilhouette.vue'

withDefaults(defineProps<{ section: PortfolioSection; view?: PortfolioSection; reducedMotion: boolean; terminalFocused: boolean; focusedSection?: TerminalSection | null; compact?: boolean; audioOpen?: boolean; discoveries?: readonly DiscoveryId[] }>(), { compact: false, audioOpen: false, discoveries: () => [] })
const emit = defineEmits<{ discover: [id: DiscoveryId]; activate: [section: TerminalSection]; hover: [value: boolean]; unavailable: []; audio: []; audioHover: [value: boolean]; audioAnchor: [position: [number, number]]; projectAnchor: [position: [number, number]] }>()
</script>

<template>
  <TresCanvas clear-color="#b9b9b9" :dpr="[1, compact ? 1 : 1.5]" shadows render-mode="on-demand" @error="emit('unavailable')">
    <TresPerspectiveCamera :position="overviewView.position" :look-at="overviewView.target" :fov="overviewView.fov" :near="0.1" :far="400" />
    <TresFog attach="fog" :args="['#b9b9b9', 18, 305]" />
    <TresHemisphereLight color="#ffffff" ground-color="#555555" :intensity="1.38291" />
    <TresAmbientLight color="#ffffff" :intensity="0.246636" />
    <!-- Un éclairage de remplissage large révèle la façade et le palier droits sur mobile, sans calcul d'ombres supplémentaire. -->
    <TresPointLight v-if="compact" name="mobile-uplink-fill" color="#ffffff" :position="[24, 10, 12]" :intensity="234" :distance="48" :decay="2" />
    <TresDirectionalLight color="#ffffff" :position="[2, 38, -26]" :intensity="3.07551" cast-shadow :shadow-mapSize-width="compact ? 1024 : 2048" :shadow-mapSize-height="compact ? 1024 : 2048" :shadow-camera-left="-28" :shadow-camera-right="28" :shadow-camera-top="35" :shadow-camera-bottom="-25" :shadow-camera-far="140" :shadow-normalBias="0.08" />
    <IndustrialStructure />
    <SceneDiscoveries :activated="discoveries" :reduced-motion="reducedMotion" :interactive="section === 'overview' && !audioOpen && (view ?? section) === 'overview'" @discover="emit('discover', $event)" @hover="emit('hover', $event)" />
    <WallSpeaker v-if="!compact" :active="audioOpen" :interactive="section === 'overview' && !audioOpen" @activate="emit('audio')" @hover="emit('audioHover', $event)" />
    <CameraRig :section="view ?? section" :compact="compact" :reduced-motion="reducedMotion" @project-anchor="emit('projectAnchor', $event)" @audio-anchor="emit('audioAnchor', $event)" />
    <component :is="sceneObjects[terminal.id]" v-for="terminal in TERMINALS" :key="terminal.id" :interactive="section === 'overview'" v-bind="terminal.id === 'projects' ? { active: (view ?? section) === 'projects' } : {}" :focused="focusedSection === terminal.id || (terminal.id === 'projects' && terminalFocused)" @activate="emit('activate', terminal.id)" @hover="emit('hover', $event)" />
    <CharacterSilhouette :section="section" />
  </TresCanvas>
</template>
