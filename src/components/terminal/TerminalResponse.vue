<script setup lang="ts">
import type { TerminalEntry } from '../../composables/useTerminal'
import { TERMINAL_COMMANDS } from './terminalCommands'
import { PROJECTS } from '../../data/projects'
import { portfolio, TERMINALS, type TerminalSection } from '../../data/portfolio'
import { computed } from 'vue'
import { emailHref, githubHref } from '../../data/portfolioLinks'
const props = withDefaults(defineProps<{ entry: TerminalEntry; headingId: string; section?: TerminalSection }>(), { section: 'projects' })
const terminal = computed(() => TERMINALS.find(item => item.id === props.section)!)
const links = computed(() => ({ email: emailHref(portfolio.email), github: githubHref(portfolio.github) }))
defineEmits<{ project: [id: string] }>()
</script>

<template>
  <section class="terminal-response" :aria-labelledby="headingId">
    <p class="command-line"><span aria-hidden="true">node07:~$</span> <code>{{ entry.command }}</code></p>
    <template v-if="entry.kind === 'projects'">
      <h3 :id="headingId">Répertoire des projets</h3>
      <p class="output-summary">2 emplacements · 0 projet publié</p>
      <ul class="project-directory">
        <li v-for="project in PROJECTS" :key="project.id"><button type="button" @click="$emit('project', project.id)"><span>/projects/{{ project.id }}</span> {{ project.title }} <span aria-hidden="true">↗</span></button></li>
      </ul>
      <p class="terminal-notice">Cliquez sur un emplacement ou tapez <code>project 01</code> pour ouvrir sa page dans un onglet.</p>
      <p class="terminal-notice">Aucun projet client ni réalisation professionnelle n’est présenté dans ces emplacements.</p>
      <p class="output-end"><span aria-hidden="true">↳</span> Fin du répertoire.</p>
    </template>
    <template v-else-if="entry.kind === 'skills'">
      <h3 :id="headingId">SKILLS / Compétences</h3>
      <p>Technologies utilisées dans ce portfolio :</p>
      <ul><li v-for="technology in portfolio.technologies" :key="technology">{{ technology }}</li></ul>
      <p class="terminal-notice">Le profil, les autres outils et les expériences restent à renseigner. Aucune jauge de maîtrise n’est déduite du prototype.</p>
    </template>
    <template v-else-if="entry.kind === 'contact'">
      <h3 :id="headingId">UPLINK / Contact</h3>
      <p>{{ portfolio.presentation }}</p>
      <dl class="session-details">
        <dt>email</dt><dd><a v-if="links.email" :href="links.email">{{ portfolio.email }}</a><span v-else>À renseigner</span></dd>
        <dt>GitHub</dt><dd><a v-if="links.github" :href="links.github" target="_blank" rel="noopener noreferrer">Consulter GitHub ↗</a><span v-else>À renseigner</span></dd>
        <dt>disponibilité</dt><dd>{{ portfolio.availability ?? 'À renseigner' }}</dd>
      </dl>
    </template>
    <template v-else-if="entry.kind === 'session'">
      <h3 :id="headingId">Informations de session</h3>
      <dl class="session-details"><dt>nom</dt><dd>NODE_07</dd><dt>terminal</dt><dd>{{ terminal.number }} / {{ terminal.name }}</dd><dt>contenu</dt><dd>Démonstration</dd></dl>
      <p class="terminal-notice">Fermer, exit ou Échap permet de retrouver la vue d’ensemble.</p>
      <p class="output-end"><span aria-hidden="true">↳</span> Fin de session consultée.</p>
    </template>
    <template v-else-if="entry.kind === 'help'">
      <h3 :id="headingId">Commandes disponibles</h3>
      <dl class="session-details"><template v-for="command in TERMINAL_COMMANDS" :key="command.name"><dt><code>{{ command.name }}</code></dt><dd>{{ command.description }}</dd></template></dl>
      <p><code>project &lt;id&gt;</code> · Ouvrir un projet dans un onglet, par exemple <code>project 01</code>.</p>
      <p class="terminal-notice">Saisissez une commande puis Entrée, ou utilisez les boutons. L’historique est remis à zéro à la fermeture.</p>
    </template>
    <template v-else>
      <h3 :id="headingId">Commande non reconnue</h3>
      <p class="terminal-error">{{ entry.message }}</p>
    </template>
  </section>
</template>
