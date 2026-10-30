export const DISCOVERIES = [
  { id: 'lamp', label: 'la lampe de maintenance', position: [17.65, 7, -5] },
  { id: 'cable', label: 'Décrocher le câble mural', position: [-11.7, 8.5, -7.95] },
  { id: 'beacon', label: 'la balise lointaine', position: [-64, 54, -146] },
] as const

export type DiscoveryId = typeof DISCOVERIES[number]['id']

export const CABLE_MOTION = {
  duration: 6.4,
  fallDuration: 1.344,
  initialAngle: 1.15,
  angularFrequency: 4.2,
  damping: 0.65,
  fadeDuration: 1.2,
} as const
