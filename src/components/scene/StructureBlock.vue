<script setup lang="ts">
defineProps<{
  position: [number, number, number]
  size: [number, number, number]
  color?: string
}>()
</script>

<template>
  <TresMesh :position="position" cast-shadow receive-shadow>
    <TresBoxGeometry :args="size" />
    <TresMeshStandardMaterial :color="color ?? '#444444'" :roughness="0.9" :metalness="0.15" />
  </TresMesh>
</template>
