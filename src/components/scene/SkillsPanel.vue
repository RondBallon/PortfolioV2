<script setup lang="ts">
import StructureBlock from './StructureBlock.vue'
import SkillsMap from './SkillsMap.vue'
import { terminalPositions } from './sceneViews'
import { useSceneHighlight } from '../../composables/useSceneHighlight'

const props = withDefaults(defineProps<{ focused: boolean; interactive?: boolean }>(), { interactive: true })
const emit = defineEmits<{ activate: []; hover: [value: boolean] }>()
const { highlighted, setHover } = useSceneHighlight(() => props.focused, value => emit('hover', value), () => props.interactive)
</script>

<template>
  <TresGroup :position="terminalPositions.skills" :rotation="[0, 0.35, 0]" @click="emit('activate')" @pointerenter="setHover(true)" @pointerleave="setHover(false)">
    <StructureBlock v-for="x in [-0.8, 0.8]" :key="x" :position="[x, 0.14, 0]" :size="[0.46, 0.28, 0.8]" color="#353535" />
    <StructureBlock v-for="x in [-0.78, 0.78]" :key="'post-' + x" :position="[x, 1.65, -0.11]" :size="[0.11, 3.1, 0.14]" color="#444444" />
    <StructureBlock :position="[0, 2.1, 0]" :size="[1.98, 2.22, 0.25]" :color="highlighted ? '#777777' : '#404040'" />
    <StructureBlock :position="[0, 3.25, 0.05]" :size="[2.15, 0.12, 0.52]" color="#333333" />
    <StructureBlock :position="[0.12, 3.17, 0.29]" :size="[0.8, 0.025, 0.08]" color="#bcbcbc" />
    <TresPointLight color="#ffffff" :position="[0.12, 3.08, 0.55]" :intensity="5" :distance="3.5" :decay="2" />
    <SkillsMap :highlighted="highlighted" />
    <!-- Des bandes de maintien irrégulières et des fixations en relief donnent une présence matérielle à la carte. -->
    <TresGroup :position="[-0.6, 2.99, 0.17]" :rotation="[0, 0, 0.18]">
      <StructureBlock :position="[0, 0, 0]" :size="[0.42, 0.07, 0.025]" color="#555555" />
    </TresGroup>
    <StructureBlock :position="[0.58, 1.19, 0.17]" :size="[0.38, 0.09, 0.035]" color="#777777" />
    <StructureBlock v-for="x in [-0.9, 0.9]" :key="'bolt-' + x" :position="[x, 2.97, 0.15]" :size="[0.045, 0.045, 0.06]" color="#aaaaaa" />
    <StructureBlock :position="[0.7, 0.73, -0.11]" :size="[0.32, 0.1, 0.23]" color="#666666" />
  </TresGroup>
</template>
