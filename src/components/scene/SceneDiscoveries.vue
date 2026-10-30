<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { useTresContext } from '@tresjs/core'
import { DISCOVERIES, type DiscoveryId } from '../../data/sceneDiscoveries'
import { useDiscoveryMotion } from '../../composables/useDiscoveryMotion'
import { createDiscoveryModel } from './discoveryModel'

const props = defineProps<{ activated: readonly DiscoveryId[]; reducedMotion: boolean; interactive: boolean }>()
const emit = defineEmits<{ discover: [id: DiscoveryId]; hover: [value: boolean] }>()
const model = createDiscoveryModel()
model.update('beacon', 1, props.activated.includes('beacon'))
const { renderer } = useTresContext()
useDiscoveryMotion(() => props.activated, () => props.reducedMotion, () => props.interactive, model.update, () => renderer.invalidate())
function hover(id: DiscoveryId, value: boolean) {
  const enabled = value && props.interactive && !(id === 'cable' && props.activated.includes(id))
  model.highlight(id, enabled)
  emit('hover', enabled)
  renderer.invalidate()
}
function discover(id: DiscoveryId) {
  if (!props.interactive || (id === 'cable' && props.activated.includes(id))) return
  hover(id, false)
  emit('discover', id)
}
// TresJS attache des écouteurs natifs Three.js : conserver leur identité lors des changements de propriétés.
const objects = DISCOVERIES.map(item => ({
  ...item,
  click: () => discover(item.id),
  enter: () => hover(item.id, true),
  leave: () => hover(item.id, false),
}))
watch(() => [props.interactive, props.activated], () => {
  DISCOVERIES.forEach(({ id }) => model.highlight(id, false))
  emit('hover', false)
  renderer.invalidate()
})
onBeforeUnmount(model.dispose)
</script>

<template>
  <primitive v-for="item in objects" :key="item.id" :object="model.objects[item.id]" @click="item.click" @pointerenter="item.enter" @pointerleave="item.leave" />
</template>
