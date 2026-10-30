<script setup lang="ts">
import StructureBlock from './StructureBlock.vue'
import { speakerPosition } from './sceneViews'
import { useSceneHighlight } from '../../composables/useSceneHighlight'

const cabinetRotation: [number, number, number] = [0, Math.PI / 2, 0]
const driverRotation: [number, number, number] = [Math.PI / 2, 0, 0]

const props = defineProps<{ active: boolean; interactive: boolean }>()
const emit = defineEmits<{ activate: []; hover: [value: boolean] }>()
const { highlighted, setHover } = useSceneHighlight(() => props.active, value => emit('hover', value), () => props.interactive)
</script>

<template>
  <TresGroup name="wall-speaker" :position="speakerPosition" :rotation="cabinetRotation" @click="interactive && emit('activate')" @pointerenter="setHover(true)" @pointerleave="setHover(false)">
    <!-- Support contre le pilier, caisson usé et haut-parleur circulaire protégé. -->
    <StructureBlock :position="[0, 0, -0.46]" :size="[1.65, 0.15, 0.55]" color="#777777" />
    <StructureBlock v-for="x in [-0.77, 0.77]" :key="x" :position="[x, 0, -0.1]" :size="[0.1, 1.4, 0.65]" color="#666666" />
    <StructureBlock :position="[0, 0, 0]" :size="[1.4, 1.85, 0.7]" :color="highlighted ? '#999999' : '#666666'" />
    <StructureBlock :position="[0, 0, 0.37]" :size="[1.22, 1.65, 0.08]" color="#1b1b1b" />
    <TresMesh :position="[0, -0.23, 0.46]" :rotation="driverRotation">
      <TresCylinderGeometry :args="[0.46, 0.36, 0.13, 20]" />
      <TresMeshStandardMaterial :color="highlighted ? '#777777' : '#444444'" :roughness="0.85" />
    </TresMesh>
    <TresMesh :position="[0, -0.23, 0.54]">
      <TresTorusGeometry :args="[0.47, 0.035, 6, 24]" />
      <TresMeshStandardMaterial color="#aaaaaa" :metalness="0.4" :roughness="0.6" />
    </TresMesh>
    <StructureBlock :position="[0, 0.53, 0.45]" :size="[0.72, 0.24, 0.14]" color="#777777" />
    <StructureBlock :position="[0, 0.53, 0.53]" :size="[0.6, 0.12, 0.03]" color="#171717" />
    <StructureBlock v-for="y in [-0.61, -0.22, 0.17]" :key="y" :position="[0, y, 0.59]" :size="[1.13, 0.035, 0.055]" color="#999999" />
    <StructureBlock :position="[0.32, -0.78, 0.43]" :size="[0.39, 0.08, 0.025]" color="#bcbcbc" />
    <TresPointLight color="#ffffff" :position="[0.3, 1.1, 1.6]" :intensity="4" :distance="4" :decay="2" />
  </TresGroup>
</template>
