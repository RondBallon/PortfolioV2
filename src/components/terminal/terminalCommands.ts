import { PROJECTS } from '../../data/projects'

export const COMMAND_LIMIT = 160
export const HISTORY_LIMIT = 30
export const TERMINAL_COMMANDS = [
  { name: 'help', label: 'Aide', description: 'Afficher les commandes disponibles.' },
  { name: 'projects', label: 'Projets', description: 'Afficher les projets de démonstration.' },
  { name: 'session', label: 'Session', description: 'Consulter les informations de session.' },
  { name: 'clear', label: 'Effacer', description: 'Effacer les sorties de la console.' },
  { name: 'exit', label: 'Fermer', description: 'Fermer le terminal et revenir à la scène.' },
  { name: 'skills', label: 'SKILLS', description: 'Consulter les technologies du portfolio.' },
  { name: 'contact', label: 'UPLINK', description: 'Consulter le profil et les contacts.' },
] as const

export type OutputKind = 'help' | 'projects' | 'session' | 'skills' | 'contact' | 'error'
export type CommandResult = { kind: Exclude<OutputKind, 'error'> | 'clear' | 'exit' | 'empty' } | { kind: 'error'; message: string } | { kind: 'project'; projectId: string }

/** Liste blanche stricte : le texte ne doit jamais être exécuté comme du code ni transmis à un interpréteur de commandes. */
export function parseTerminalCommand(raw: string): CommandResult {
  const command = raw.trim().toLowerCase()
  if (!command) return { kind: 'empty' }
  if (raw.length > COMMAND_LIMIT) return { kind: 'error', message: `Commande trop longue (${COMMAND_LIMIT} caractères maximum).` }
  const project = command.match(/^project\s+(\S+)$/)
  if (project) {
    return PROJECTS.some((entry) => entry.id === project[1])
      ? { kind: 'project', projectId: project[1] }
      : { kind: 'error', message: 'Projet introuvable. Tapez projects pour consulter le répertoire.' }
  }
  switch (command) {
    case 'skills': case 'contact': case 'help': case 'projects': case 'session': case 'clear': case 'exit': return { kind: command }
    default: return { kind: 'error', message: 'Commande inconnue. Tapez help ou utilisez les boutons.' }
  }
}
