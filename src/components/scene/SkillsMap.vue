<script setup lang="ts">
import { onBeforeUnmount } from 'vue'
import { CanvasTexture, SRGBColorSpace } from 'three'

defineProps<{ highlighted: boolean }>()

// Plan de quartier imprimé, généré localement : aucun écran, matériau émissif ou asset externe.
const canvas = document.createElement('canvas')
canvas.width = 384
canvas.height = 448
const context = canvas.getContext('2d')!
context.fillStyle = '#9b9b9b'
context.fillRect(0, 0, 384, 448)
context.fillStyle = '#bdbdbd'
context.fillRect(12, 12, 360, 424)
context.fillStyle = '#303030'
context.font = 'bold 23px monospace'
context.fillText('02 / SKILLS', 28, 45)
context.font = '10px monospace'
context.fillText('NODE_07   /   SECTOR ATLAS', 28, 65)
// Emprises de bâtiments irrégulières, conduites techniques et liaisons interrompues.
for (let row = 0; row < 5; row++) {
  for (let column = 0; column < 4; column++) {
    const x = 30 + column * 82 + (row % 2) * 9
    const y = 94 + row * 52
    context.fillStyle = '#777777'
    context.fillRect(x, y, 45 - column * 4, 27 + (row % 3) * 3)
    context.fillStyle = '#a6a6a6'
    context.fillRect(x + 4, y + 4, 22, 16)
  }
}
context.fillStyle = '#444444'
for (const [x, y, width, height] of [[85, 83, 3, 265], [180, 125, 3, 220], [265, 83, 3, 196], [48, 183, 278, 3], [85, 287, 245, 3], [180, 338, 150, 3]]) {
  context.fillRect(x, y, width, height)
}
context.fillRect(172, 277, 20, 20)
context.fillStyle = '#dddddd'
context.fillRect(178, 283, 8, 8)
context.fillStyle = '#303030'
context.font = '11px monospace'
context.fillText('YOU ARE HERE / 07', 28, 374)
context.fillRect(28, 389, 328, 1)
context.font = '10px monospace'
context.fillText('VUE / TYPESCRIPT / THREE.JS', 28, 409)
context.fillText('ARCHIVE 02     //     NO SCALE', 28, 424)
const texture = new CanvasTexture(canvas)
texture.colorSpace = SRGBColorSpace
onBeforeUnmount(() => texture.dispose())
</script>

<template>
  <TresMesh :position="[0, 2.1, 0.145]" :rotation="[0, 0, -0.025]">
    <TresPlaneGeometry :args="[1.62, 1.87]" />
    <TresMeshStandardMaterial :map="texture" :color="highlighted ? '#ffffff' : '#cccccc'" :roughness="1" />
  </TresMesh>
</template>
