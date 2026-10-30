export interface AudioTrack { title: string; file: string | null }

// Chemin relatif à public/, par exemple audio/ambience.ogg. Aucune piste externe ni lecture automatique.
export const audioTrack: AudioTrack = { title: 'Canal audio / NODE_07', file: null }
