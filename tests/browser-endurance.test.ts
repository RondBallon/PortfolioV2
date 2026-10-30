import { createRequire } from 'node:module'
import { mkdirSync, mkdtempSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, it, vi } from 'vitest'

const { checkBrowserEndurance } = createRequire(import.meta.url)('../scripts/check-browser-endurance.mjs')

it.each([false, true])('conserve le premier échec et nettoie l’endurance (nettoyage défaillant : %s)', async cleanupFails => {
  mkdirSync('.tmp', { recursive: true })
  const artifacts = mkdtempSync(resolve('.tmp/endurance-failure-'))
  const failure = new Error('cycle trop lent')
  const evaluate = vi.fn(async (expression: string) => {
    if (expression === 'window.__runEnduranceCycle()') throw failure
    if (cleanupFails && expression.startsWith('if (window.__enduranceBuffer)')) throw new Error('nettoyage trop lent')
  })
  const cdp = vi.fn(async () => ({}))
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  try {
    await expect(checkBrowserEndurance({ evaluate, cdp, artifacts, delay: async () => {}, checkGpu: vi.fn() })).rejects.toBe(failure)
    expect(evaluate).toHaveBeenCalledWith('window.__runEnduranceCycle()', 60000)
    expect(evaluate.mock.calls.some(([expression]) => expression.startsWith('if (window.__enduranceBuffer)'))).toBe(true)
    expect(cdp).toHaveBeenLastCalledWith('Emulation.setEmulatedMedia', { features: [] })
    const report = JSON.parse(readFileSync(resolve(artifacts, 'endurance.json'), 'utf8'))
    expect(report.phase).toBe('échauffement animé')
    expect(report.failure).toContain('cycle trop lent')
    expect(report.cleanupFailure).toBe(cleanupFails ? 'Error: nettoyage trop lent' : undefined)
    expect(report.cycles).toBe(0)
  } finally {
    log.mockRestore()
  }
})
