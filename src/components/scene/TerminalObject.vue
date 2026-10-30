<script setup lang="ts">
import { watch } from 'vue'
import { useTresContext } from '@tresjs/core'
import { useSceneHighlight } from '../../composables/useSceneHighlight'
import StructureBlock from './StructureBlock.vue'
import { terminalPositions } from './sceneViews'
import TerminalDetails from './TerminalDetails.vue'

import { TERMINALS, type TerminalSection } from '../../data/portfolio'
const props = withDefaults(defineProps<{ focused: boolean; section?: TerminalSection; active?: boolean; interactive?: boolean }>(), { section: 'projects', active: false, interactive: true })
const terminal = TERMINALS.find((item) => item.id === props.section)!
const emit = defineEmits<{ activate: []; hover: [value: boolean] }>()
const { highlighted, setHover } = useSceneHighlight(() => props.focused, value => emit('hover', value), () => props.interactive)
const { renderer } = useTresContext()
watch(() => props.active, () => renderer.invalidate(), { flush: 'post' })
</script>

<template>
  <TresGroup :position="terminalPositions[section]" :rotation="[0, 0.35, 0]" @click="emit('activate')" @pointerenter="setHover(true)" @pointerleave="setHover(false)">
    <StructureBlock :position="[0, 0.15, 0]" :size="[1.6, 0.3, 1.4]" color="#222222" />
    <StructureBlock :position="[0, 0.9, 0]" :size="[0.85, 1.5, 0.65]" :color="highlighted ? '#666666' : '#333333'" />
    <StructureBlock :position="[0, 1.5, 0.25]" :size="[1.3, 0.18, 0.8]" :color="highlighted ? '#555555' : '#222222'" />
    <StructureBlock :position="[0, 2.05, 0]" :size="[1.3, 1.1, 0.28]" :color="highlighted ? '#888888' : '#444444'" />
    <StructureBlock v-for="i in 4" :key="i" :position="[-0.45 + i * 0.18, 1.61, 0.4]" :size="[0.12, 0.035, 0.25]" color="#888888" />
    <StructureBlock :position="[-0.85, 1.2, -0.1]" :size="[0.1, 2.4, 0.1]" color="#222222" />
    <StructureBlock :position="[-0.4, 2.4, -0.1]" :size="[1, 0.1, 0.1]" color="#222222" />
    <StructureBlock :position="[0.65, 0.6, 0]" :size="[0.25, 0.7, 0.7]" color="#222222" />
    <TerminalDetails :lit="active" :highlighted="highlighted" :label="terminal.name" :number="terminal.number" />
    <TresPointLight color="#ffffff" :position="[0, 2.2, 0.8]" :intensity="active || highlighted ? 14 : 8" :distance="7" :decay="2" />
  </TresGroup>
</template>
