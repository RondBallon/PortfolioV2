import { afterEach, beforeEach, vi } from 'vitest'
import { enableAutoUnmount } from '@vue/test-utils'

enableAutoUnmount(afterEach)

for (const method of ['showModal', 'close'] as const) {
  if (typeof HTMLDialogElement.prototype[method] !== 'function') {
    Object.defineProperty(HTMLDialogElement.prototype, method, { configurable: true, writable: true, value() {} })
  }
}

// Seules les API navigateur absentes de jsdom sont simulées. Le comportement réel des dialogues est
// également vérifié par la suite Chrome, qui ne charge jamais ces simulations.
beforeEach(() => {
  const queries = new Map<string, MediaQueryList>()
  vi.stubGlobal('matchMedia', vi.fn((query: string) => {
    if (!queries.has(query)) queries.set(query, Object.assign(new EventTarget(), {
      matches: false, media: query, onchange: null,
      addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: EventTarget.prototype.dispatchEvent,
    }) as MediaQueryList)
    return queries.get(query)!
  }))
  vi.spyOn(HTMLDialogElement.prototype, 'showModal').mockImplementation(function (this: HTMLDialogElement) {
    this.open = true
    this.querySelector<HTMLElement>('[autofocus]')?.focus()
  })
  vi.spyOn(HTMLDialogElement.prototype, 'close').mockImplementation(function (this: HTMLDialogElement) {
    this.open = false
    this.dispatchEvent(new Event('close'))
  })
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  document.body.replaceChildren()
  document.body.style.overflow = ''
})
