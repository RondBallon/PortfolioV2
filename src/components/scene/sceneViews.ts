export const overviewView = {
  position: [14, 5.8, 22] as [number, number, number],
  target: [-2, 7.5, -24] as [number, number, number],
  fov: 54,
}
export const projectsView = {
  position: [-2, 3.1, 8] as [number, number, number],
  target: [-7.5, 1.8, 1] as [number, number, number],
}
export const terminalPosition: [number, number, number] = [-7.5, 0, 1]
export const speakerPosition: [number, number, number] = [-11.45, 13.5, 4.85]

export const terminalPositions = { projects: terminalPosition, skills: [1.7, 0, 0.4], contact: [18.6, 0, 3.5] } satisfies Record<string, [number, number, number]>
export const terminalViews = {
 projects: projectsView,
 skills: { position: [7, 3.1, 8], target: [1.7, 1.8, 0.4] },
 contact: { position: [21.5, 3.1, 11.1], target: [18.6, 1.97, 3.5] },
} satisfies Record<string, { position: [number, number, number]; target: [number, number, number] }>

// Les cadrages portrait centrent l'objet au-dessus des commandes mobiles, sans décalage pour un panneau latéral.
export const mobileOverviewView = {
  position: [10.1, 11.6, 62] as [number, number, number],
  target: [5.5, 7, -8] as [number, number, number],
}
export const mobileTerminalViews = {
  projects: { position: [-4.2, 3.6, 10.5], target: [-7.5, 1, 1] },
  skills: { position: [5, 3.6, 10], target: [1.7, 1, 0.4] },
  contact: { position: [21.7, 3.6, 13.2], target: [18.6, 1.1, 3.5] },
} satisfies Record<string, { position: [number, number, number]; target: [number, number, number] }>
