import { PROJECTS } from './projects'

export type TerminalSection = 'projects' | 'skills' | 'contact'
export const TERMINALS = [
  { id: 'projects', number: '01', name: 'PROJECTS', label: 'Projets' },
  { id: 'skills', number: '02', name: 'SKILLS', label: 'Compétences' },
  { id: 'contact', number: '03', name: 'UPLINK', label: 'Contact' },
] as const

// Contenus éditoriaux : aucune expérience professionnelle déduite de la stack.
export const portfolio = {
  projects: PROJECTS,
  technologies: ['Vue 3', 'TypeScript', 'Three.js / TresJS', 'GSAP', 'CSS', 'Vitest'],
  presentation: 'Présentation du profil à renseigner.',
  email: null as string | null,
  github: null as string | null,
  availability: null as string | null,
}
