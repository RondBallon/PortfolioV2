type GpuLogEntry = { source: string; level: string; text: string }

/** Diagnostic de synchronisation du pilote, distinct d'une erreur WebGL. */
export function isReadbackPerformanceWarning(entry: GpuLogEntry): boolean {
  return entry.source === 'rendering' && entry.level === 'warning'
    && /^\[\.WebGL-0x[0-9a-f]+\]GL Driver Message \(OpenGL, Performance, GL_CLOSE_PATH_NV, High\): GPU stall due to ReadPixels(?: \(this message will no longer repeat\))?$/.test(entry.text)
}
