import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { installGpuProbe, assertGpuHealthy } from './browser-gpu-probe.mjs'

// Firefox utilise le protocole distant WebDriver BiDi, et non CDP.
const firefoxPath = process.env.FIREFOX_PATH || 'C:/Program Files/Mozilla Firefox/firefox.exe'
assert.ok(existsSync(firefoxPath), 'Set FIREFOX_PATH to the Firefox executable')
const production = process.env.BROWSER_PRODUCTION === '1'
const url = 'http://127.0.0.1:5180' + (process.env.TEST_BASE || '/')
const artifacts = resolve('.tmp/firefox-check')
const profile = resolve(artifacts, 'profile-' + Date.now())
mkdirSync(profile, { recursive: true })
const delay = ms => new Promise(done => setTimeout(done, ms))
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', ...(production ? ['preview', '--base', process.env.TEST_BASE || '/', '--outDir', process.env.TEST_DIST || 'dist'] : []), '--host', '127.0.0.1', '--port', '5180', '--strictPort'], { stdio: 'ignore', windowsHide: true })
let browser, socket, context
let sequence = 0
const pending = new Map()
const errors = []
function bidi(method, params = {}) {
  return new Promise((resolveRequest, reject) => {
    const id = ++sequence
    const timer = setTimeout(() => { pending.delete(id); reject(new Error('Timeout: ' + method)) }, 30000)
    pending.set(id, { resolve: value => { clearTimeout(timer); resolveRequest(value) }, reject: error => { clearTimeout(timer); reject(error) } })
    socket.send(JSON.stringify({ id, method, params }))
  })
}
async function evaluate(expression) {
  const result = await bidi('script.evaluate', { expression: '(async () => JSON.stringify(await (' + expression + ')))()', target: { context }, awaitPromise: true })
  assert.notEqual(result.type, 'exception', JSON.stringify(result))
  return result.result.value === undefined ? undefined : JSON.parse(result.result.value)
}
async function waitFor(expression) {
  for (let n = 0; n < 150; n++) {
    if (await evaluate(expression)) return
    await delay(200)
  }
  throw new Error('Firefox readiness timeout: ' + expression)
}
try {
  let ready = false
  for (let n = 0; n < 100; n++) {
    try { ready = (await fetch(url)).ok } catch {}
    if (ready) break
    await delay(200)
  }
  assert.ok(ready, 'Vite did not start')
  browser = spawn(firefoxPath, ['--headless', '--no-remote', '--profile', profile, '--remote-debugging-port', '9240', 'about:blank'], { stdio: 'ignore', windowsHide: true })
  for (let n = 0; n < 100; n++) {
    try {
      socket = new WebSocket('ws://127.0.0.1:9240/session')
      await new Promise((done, reject) => { socket.addEventListener('open', done, { once: true }); socket.addEventListener('error', reject, { once: true }) })
      break
    } catch { await delay(200) }
  }
  assert.equal(socket.readyState, WebSocket.OPEN, 'Firefox BiDi connection unavailable')
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data)
    if (message.id) {
      const request = pending.get(message.id)
      pending.delete(message.id)
      if (message.type === 'error') request?.reject(new Error(JSON.stringify(message)))
      else request?.resolve(message.result)
    }
    if (message.method === 'log.entryAdded' && (message.params.level === 'error' || /Framebuffer|texStorage|GL_INVALID/i.test(message.params.text || ''))) errors.push(message.params)
  })
  await bidi('session.new', { capabilities: { alwaysMatch: { acceptInsecureCerts: true } } })
  await bidi('session.subscribe', { events: ['log.entryAdded'] })
  context = (await bidi('browsingContext.create', { type: 'tab' })).context
  await bidi('script.addPreloadScript', { functionDeclaration: installGpuProbe.toString() })
  await bidi('browsingContext.setViewport', { context, viewport: { width: 1440, height: 900 }, devicePixelRatio: 1 })
  await bidi('browsingContext.navigate', { context, url, wait: 'complete' })
  await waitFor('!!document.querySelector("canvas")')
  await delay(2000)
  let state = await evaluate('window.__gpu.snapshot()')
  assertGpuHealthy(assert, state, 'Firefox desktop')
  assert.ok(state.allocations.some(a => a.width === 2048 && a.height === 2048), 'Firefox shadow target dimensions')
  for (const section of ['projects', 'skills', 'contact']) {
    await evaluate('document.querySelector("#nav-' + section + '").click()')
    await waitFor('document.querySelector("dialog").open')
    assert.equal(await evaluate('document.activeElement.className'), 'panel-close')
    await delay(1400)
    await evaluate('document.querySelector(".panel-close").click()')
    await delay(1400)
    assert.equal(await evaluate('document.activeElement.id'), 'nav-' + section)
  }
  await bidi('browsingContext.setViewport', { context, viewport: { width: 390, height: 844 }, devicePixelRatio: 2 })
  await delay(1500)
  state = await evaluate('window.__gpu.snapshot()')
  assertGpuHealthy(assert, state, 'Firefox mobile size')
  assert.ok(state.allocations.some(a => a.width === 1024 && a.height === 1024), 'Compact shadow target dimensions')
  assert.ok(await evaluate('document.querySelector("canvas").width <= innerWidth * 1.01'), 'Compact DPR bounded to one')
  await evaluate('document.querySelector("#mobile-projects").click()')
  assert.equal(await evaluate('document.querySelector("dialog").open'), false, 'Mobile selection must not open the panel')
  await evaluate('document.querySelector("#mobile-consult").click()')
  assert.ok(await evaluate('document.querySelector("dialog").scrollWidth <= innerWidth'), 'Mobile panel fits')
  const screenshot = await bidi('browsingContext.captureScreenshot', { context })
  writeFileSync(resolve(artifacts, 'mobile.png'), Buffer.from(screenshot.data, 'base64'))
  await evaluate('document.querySelector(".panel-close").click()')
  assert.deepEqual(errors, [], 'Firefox console errors: ' + JSON.stringify(errors))
  writeFileSync(resolve(artifacts, 'gpu.json'), JSON.stringify(state, null, 2))
  await evaluate('document.querySelector("canvas").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext()')
  await waitFor('!!document.querySelector(".scene-fallback")')
  await evaluate('document.querySelector("#nav-contact").click()')
  assert.equal(await evaluate('document.querySelector("dialog").open'), true, 'Firefox HTML fallback after context loss')
  console.log('PASS Firefox: real GPU, desktop/mobile sizes, compact shadows/DPR, three dialogs, focus restore, context loss fallback')
} finally {
  if (socket?.readyState === WebSocket.OPEN) {
    await bidi('browser.close').catch(() => {})
    socket.close()
  }
  browser?.kill()
  server.kill()
}
