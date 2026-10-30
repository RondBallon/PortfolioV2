<script setup lang="ts">
import { onBeforeUnmount } from 'vue'
import { BoxGeometry, CanvasTexture, CatmullRomCurve3, EdgesGeometry, SRGBColorSpace, TubeGeometry, Vector3 } from 'three'

const props = withDefaults(defineProps<{ highlighted: boolean; lit?: boolean; label?: string; number?: string }>(), { label: 'PROJECTS', number: '01', lit: false })

const screen = document.createElement('canvas')
screen.width = 256
screen.height = 192
const context = screen.getContext('2d')!
context.fillStyle = '#cecece'
context.fillRect(0, 0, 256, 192)
context.fillStyle = '#eeeeee'
context.fillRect(8, 8, 240, 24)
context.fillRect(84, 40, 164, 144)
context.fillStyle = '#555555'
context.font = '12px monospace'
context.fillText('NODE_07 / ' + props.label, 16, 24)
context.font = '9px monospace'
context.fillText(props.number + ' / ONLINE', 94, 58)
for (let row = 0; row < 8; row++) {
  context.fillStyle = row % 3 === 0 ? '#777777' : '#aaaaaa'
  context.fillRect(12, 44 + row * 17, 58, 7)
  context.fillRect(94, 75 + row * 12, 80 + row % 3 * 20, 3)
}
const screenTexture = new CanvasTexture(screen)
screenTexture.colorSpace = SRGBColorSpace
const frame = new BoxGeometry(1.38, 1.18, 0.34)
const outline = new EdgesGeometry(frame)
frame.dispose()
const cablePaths = [
  [[-0.75, 2.4, -0.2], [-1, 2.1, -0.2], [-1.05, 0.3, 0], [-1.8, 0.11, 0.6], [-2.4, 0.1, 1.4], [-3, 0.1, 1.6]],
  [[0.6, 1.4, -0.2], [0.9, 0.6, -0.3], [1.1, 0.1, 0.2], [1.6, 0.1, 0.9], [2.5, 0.1, 0.6], [3.4, 0.1, 0.7]],
]
const cables = cablePaths.map((path) => new TubeGeometry(
  new CatmullRomCurve3(path.map(([x, y, z]) => new Vector3(x, y, z))), 24, 0.035, 6, false,
))
onBeforeUnmount(() => {
  screenTexture.dispose()
  outline.dispose()
  cables.forEach((geometry) => geometry.dispose())
})
</script>

<template>
  <TresMesh :position="[0, 2.05, 0.155]">
    <TresPlaneGeometry :args="[1.05, 0.8]" />
    <TresMeshBasicMaterial :map="screenTexture" :color="highlighted || lit ? '#cccccc' : '#999999'" :tone-mapped="false" />
  </TresMesh>
  <TresLineSegments :position="[0, 2.05, 0]" :geometry="outline" :visible="highlighted">
    <TresLineBasicMaterial color="#dddddd" :tone-mapped="false" />
  </TresLineSegments>
  <TresMesh v-for="(geometry, index) in cables" :key="index" :geometry="geometry">
    <TresMeshStandardMaterial color="#151515" :roughness="0.75" />
  </TresMesh>
</template>
