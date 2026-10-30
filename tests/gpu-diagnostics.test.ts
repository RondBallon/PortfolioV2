import { describe, expect, it } from 'vitest'
import { isReadbackPerformanceWarning } from '../scripts/gpu-diagnostics'

const message = '[.WebGL-0x94001f5c00]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels'
const warning = { source: 'rendering', level: 'warning', text: message }

describe('classification des diagnostics du pilote GPU', () => {
  it.each(['', ' (this message will no longer repeat)'])('reconnaît uniquement le diagnostic de synchronisation connu %s', suffix => {
    expect(isReadbackPerformanceWarning({ ...warning, text: message + suffix })).toBe(true)
  })
  it.each([
    { ...warning, level: 'error' },
    { ...warning, source: 'javascript' },
    { ...warning, text: 'WebGL: INVALID_FRAMEBUFFER_OPERATION' },
    { ...warning, text: 'WebGL: texStorage2D GL_INVALID_VALUE' },
    { ...warning, text: message + ' GL_INVALID_OPERATION' },
    { ...warning, text: message.replace('Performance', 'Error') },
    { ...warning, text: 'WebGL: unknown warning' },
  ])('conserve le caractère bloquant des autres diagnostics : $text / $level', entry => {
    expect(isReadbackPerformanceWarning(entry)).toBe(false)
  })
})
