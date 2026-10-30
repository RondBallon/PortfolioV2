<script setup lang="ts">
import StructureBlock from './StructureBlock.vue'
import { terminalPositions } from './sceneViews'
import { useSceneHighlight } from '../../composables/useSceneHighlight'

const props = withDefaults(defineProps<{ focused: boolean; interactive?: boolean }>(), { interactive: true })
const emit = defineEmits<{ activate: []; hover: [value: boolean] }>()
const { highlighted, setHover } = useSceneHighlight(() => props.focused, value => emit('hover', value), () => props.interactive)
</script>

<template>
  <TresGroup :position="terminalPositions.contact" :rotation="[0, 0.35, 0]" @click="emit('activate')" @pointerenter="setHover(true)" @pointerleave="setHover(false)">
    <!-- Un reliquaire postal surdimensionné, perché sur un étroit support métallique asymétrique. -->
    <StructureBlock :position="[0, 0.12, 0]" :size="[1.15, 0.24, 1.05]" color="#333333" />
    <StructureBlock :position="[-0.16, 0.79, -0.07]" :size="[0.24, 1.4, 0.25]" color="#444444" />
    <StructureBlock :position="[0, 1.97, 0]" :size="[1.06, 1.47, 0.84]" :color="highlighted ? '#777777' : '#444444'" />
    <TresGroup :position="[0, 2.76, -0.03]" :rotation="[0, 0, -0.075]">
      <StructureBlock :position="[0, 0, 0]" :size="[1.32, 0.18, 1.04]" color="#353535" />
    </TresGroup>
    <StructureBlock :position="[0, 1.78, 0.44]" :size="[0.82, 0.8, 0.05]" :color="highlighted ? '#888888' : '#555555'" />
    <StructureBlock :position="[0, 2.27, 0.445]" :size="[0.73, 0.13, 0.025]" color="#101010" />
    <TresGroup :position="[0, 2.37, 0.49]" :rotation="[-0.3, 0, 0]">
      <StructureBlock :position="[0, 0, 0]" :size="[0.86, 0.07, 0.28]" color="#888888" />
    </TresGroup>
    <!-- Une enveloppe engagée dans la fente, une serrure et des pentures irrégulières. -->
    <TresGroup :position="[0.09, 2.26, 0.49]" :rotation="[-0.28, 0, -0.12]">
      <StructureBlock :position="[0, 0, 0]" :size="[0.38, 0.045, 0.25]" color="#bcbcbc" />
    </TresGroup>
    <StructureBlock :position="[0.23, 1.7, 0.48]" :size="[0.07, 0.16, 0.025]" color="#222222" />
    <StructureBlock v-for="y in [1.49, 2.05]" :key="y" :position="[-0.43, y, 0.47]" :size="[0.25, 0.055, 0.07]" color="#999999" />
    <StructureBlock :position="[0, 1.95, 0.48]" :size="[0.38, 0.14, 0.025]" color="#a0a0a0" />
    <StructureBlock :position="[-0.59, 2.27, -0.15]" :size="[0.08, 1.55, 0.08]" color="#444444" />
    <StructureBlock :position="[-0.52, 3.08, 0.14]" :size="[0.3, 0.12, 0.72]" color="#888888" />
    <StructureBlock :position="[-0.52, 3.01, 0.43]" :size="[0.18, 0.025, 0.12]" color="#cccccc" />
    <TresPointLight color="#ffffff" :position="[-0.45, 2.95, 0.7]" :intensity="6" :distance="4" :decay="2" />
    <StructureBlock :position="[0.33, 1.03, -0.23]" :size="[0.08, 0.6, 0.08]" color="#666666" />
  </TresGroup>
</template>
