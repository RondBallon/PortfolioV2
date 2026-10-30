<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { useTresContext } from '@tresjs/core'
import { gsap } from 'gsap'
import type { PortfolioSection } from '../../composables/usePortfolioNavigation'
import { overviewView, terminalViews, mobileOverviewView, mobileTerminalViews, terminalPosition, speakerPosition } from './sceneViews'
import { useSceneAnchor } from '../../composables/useSceneAnchor'

const props = defineProps<{ section: PortfolioSection; reducedMotion: boolean; compact?: boolean }>()
const emit = defineEmits<{ projectAnchor: [position: [number, number]]; audioAnchor: [position: [number, number]] }>()
useSceneAnchor(() => [terminalPosition[0], terminalPosition[1] + 2.6, terminalPosition[2]], point => emit('projectAnchor', point))
useSceneAnchor(() => [speakerPosition[0], speakerPosition[1] + 1, speakerPosition[2]], point => emit('audioAnchor', point))
const { camera, renderer } = useTresContext()
const pose = {
  x: overviewView.position[0], y: overviewView.position[1], z: overviewView.position[2],
  tx: overviewView.target[0], ty: overviewView.target[1], tz: overviewView.target[2],
}
let tween: gsap.core.Tween | undefined
let initialized = false

function applyPose() {
  const active = camera.activeCamera.value
  active.position.set(pose.x, pose.y, pose.z)
  active.lookAt(pose.tx, pose.ty, pose.tz)
  renderer.invalidate()
}

watch(() => [props.section, props.reducedMotion, props.compact, camera.activeCamera.value], () => {
  tween?.kill()
  const view = props.compact
    ? props.section === 'overview' ? mobileOverviewView : mobileTerminalViews[props.section]
    : props.section === 'overview' ? overviewView : terminalViews[props.section]
  const target = {
    x: view.position[0],
    y: view.position[1], z: view.position[2],
    tx: view.target[0], ty: view.target[1], tz: view.target[2],
  }
  if (props.reducedMotion || !initialized) {
    Object.assign(pose, target)
    applyPose()
  } else {
    tween = gsap.to(pose, { ...target, duration: 1.3, ease: 'power2.inOut', onUpdate: applyPose })
  }
  initialized = true
}, { immediate: true })

onBeforeUnmount(() => tween?.kill())
</script>

<template><TresGroup /></template>
