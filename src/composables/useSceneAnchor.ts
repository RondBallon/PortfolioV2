import { onBeforeUnmount } from 'vue'
import { Vector3 } from 'three'
import { useTresContext } from '@tresjs/core'

/** Publier les coordonnées HTML normalisées uniquement après un rendu effectif de la scène. */
export function useSceneAnchor(position: () => [number, number, number], publish: (point: [number, number]) => void) {
  const { camera, renderer } = useTresContext()
  const point = new Vector3()
  let previous = ''
  const { off } = renderer.onRender(() => {
    point.set(...position()).project(camera.activeCamera.value)
    const x = (point.x + 1) / 2, y = (1 - point.y) / 2
    if (!Number.isFinite(x) || !Number.isFinite(y)) return
    const key = x.toFixed(4) + ':' + y.toFixed(4)
    if (key === previous) return
    previous = key
    publish([x, y])
  })
  onBeforeUnmount(off)
}
