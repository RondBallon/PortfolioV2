<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { useTresContext } from '@tresjs/core'
import type { PortfolioSection } from '../../composables/usePortfolioNavigation'
import { createCharacterModel } from './characterModel'
import { terminalPositions } from './sceneViews'

const props = defineProps<{ section: PortfolioSection }>()
const { renderer } = useTresContext()
const models = {
  overview: createCharacterModel('overview'),
  projects: createCharacterModel('projects'),
  skills: createCharacterModel('skills'),
  contact: createCharacterModel('contact'),
}
// Le dessus du caillebotis du pont de liaison se trouve à y = 0.06.
models.overview.group.position.set(9.5, -0.015, 1)
models.overview.group.rotation.y = -0.2

function placeAt(section: 'projects' | 'skills' | 'contact', side: number, distance: number, yaw: number) {
  const [x, y, z] = terminalPositions[section]
  models[section].group.position.set(x + Math.cos(0.35) * side + Math.sin(0.35) * distance, y, z - Math.sin(0.35) * side + Math.cos(0.35) * distance)
  models[section].group.rotation.y = yaw
}
placeAt('projects', 0, 1.1, 0.35)
placeAt('skills', -0.52, 1.15, 0.25)
placeAt('contact', -0.45, 0.98, -0.15)

watch(() => props.section, (section) => {
  for (const [id, model] of Object.entries(models)) model.group.visible = id === section
  renderer.invalidate()
}, { immediate: true })
onBeforeUnmount(() => Object.values(models).forEach(model => model.dispose()))
</script>

<template>
  <primitive v-for="(model, id) in models" :key="id" :object="model.group" />
</template>
