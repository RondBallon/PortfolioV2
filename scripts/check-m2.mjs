import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { PerspectiveCamera, Vector3 } from 'three'
import { overviewView, terminalPosition, terminalPositions, speakerPosition } from '../src/components/scene/sceneViews.ts'
import { CABLE_MOTION, DISCOVERIES } from '../src/data/sceneDiscoveries.ts'
import { installGpuProbe, assertGpuHealthy } from './browser-gpu-probe.mjs'
import { installResourceProbe } from './browser-resource-probe.mjs'
import { checkBrowserEndurance } from './check-browser-endurance.mjs'
import { isReadbackPerformanceWarning } from './gpu-diagnostics.ts'

// Test d’intégration via le protocole de débogage natif de Chrome, sans dépendance de test supplémentaire.
const chromePath = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
assert.ok(existsSync(chromePath), 'Set CHROME_PATH to a Chromium browser executable.')
const production = process.env.BROWSER_PRODUCTION === '1'
// Le rendu logiciel CI peut immobiliser le renderer pendant un redimensionnement.
const commandTimeoutMs = process.env.CI ? 60000 : 10000
const base = process.env.TEST_BASE || '/'
const siteUrl = 'http://127.0.0.1:5178' + base
const artifacts = resolve(production ? '.tmp/production-check' : '.tmp/m2-check')
mkdirSync(artifacts, { recursive: true })
const delay = (ms) => new Promise((done) => setTimeout(done, ms))
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', ...(production ? ['preview', '--base', base, '--outDir', process.env.TEST_DIST || 'dist'] : []), '--host', '127.0.0.1', '--port', '5178', '--strictPort'], { stdio: 'pipe', windowsHide: true })
let serverLog = ''
for (const stream of [server.stdout, server.stderr]) stream.on('data', chunk => { serverLog = (serverLog + chunk.toString()).slice(-100000) })
let browser
let browserLog = ''
let browserError
let socket
let sequence = 0
const pending = new Map()
const errors = []
const gpuWarnings = []
const accessibility = []
async function checkGpu(label) {
  const state = await evaluate('window.__gpu.snapshot()')
  writeFileSync(resolve(artifacts, 'gpu.json'), JSON.stringify({ label, ...state }, null, 2))
  assertGpuHealthy(assert, state, label)
  return state
}
async function checkAccessibility(label) {
  if (!await evaluate('!!window.axe')) await evaluate(readFileSync('node_modules/axe-core/axe.min.js', 'utf8'))
  const result = await evaluate('axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } }).then(({ violations, incomplete }) => ({ violations, incomplete: incomplete.map(item => item.id) }))')
  accessibility.push({ label, ...result })
  writeFileSync(resolve(artifacts, 'accessibility.json'), JSON.stringify(accessibility, null, 2))
  assert.deepEqual(result.violations, [], label + ': accessibility violations ' + JSON.stringify(result.violations))
}

async function waitForJson(url) {
  const deadline = Date.now() + 60000
  while (Date.now() < deadline) {
    if (browserError) throw browserError
    if (browser.exitCode !== null || browser.signalCode !== null) {
      throw new Error(`Chrome stopped before DevTools was ready (exit=${browser.exitCode}, signal=${browser.signalCode}): ${browserLog}`)
    }
    try { const response = await fetch(url, { signal: AbortSignal.timeout(1000) }); if (response.ok) return await response.json() } catch {}
    await delay(200)
  }
  throw new Error(`Timeout: ${url}; Chrome: ${chromePath}; output: ${browserLog}`)
}

function cdp(method, params = {}, timeoutMs = commandTimeoutMs) {
  return new Promise((resolveRequest, reject) => {
    const id = ++sequence
    const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`Timeout: ${method}`)) }, timeoutMs)
    pending.set(id, { resolve: (value) => { clearTimeout(timeout); resolveRequest(value) }, reject })
    socket.send(JSON.stringify({ id, method, params }))
  })
}
async function evaluate(expression, timeoutMs = commandTimeoutMs) {
  let response
  try {
    response = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, timeoutMs)
  } catch (error) {
    throw new Error(`Evaluation failed (${timeoutMs}ms): ${expression.slice(0, 180)}`, { cause: error })
  }
  assert.ok(!response.exceptionDetails, JSON.stringify(response.exceptionDetails))
  return response.result.value
}
async function waitForExpression(expression, timeout = 30000) {
  const deadline = Date.now() + timeout
  while (Date.now() < deadline) {
    if (await evaluate(expression)) return
    await delay(200)
  }
  throw new Error(`Page readiness timeout: ${expression}`)
}
function waitForPageLoad() {
  return new Promise((done, reject) => {
    const listener = ({ data }) => {
      if (JSON.parse(data).method !== 'Page.loadEventFired') return
      clearTimeout(timer)
      socket.removeEventListener('message', listener)
      done()
    }
    const timer = setTimeout(() => {
      socket.removeEventListener('message', listener)
      reject(new Error('Page reload timeout'))
    }, 30000)
    socket.addEventListener('message', listener)
  })
}
async function key(keyName) {
  const keyCode = { Escape: 27, Enter: 13, Tab: 9 }[keyName]
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: keyName, code: keyName, windowsVirtualKeyCode: keyCode, text: keyName === 'Enter' ? '\r' : undefined })
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: keyName, code: keyName, windowsVirtualKeyCode: keyCode })
  await delay(80)
}
async function mouseClick(target, durationMs = 50, transportDelayMs = 0) {
  // Horodater le geste indépendamment de la latence CDP et du GPU du runner.
  const timestamp = Date.now() / 1000
  await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', ...target, timestamp })
  if (transportDelayMs) await delay(transportDelayMs)
  await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', ...target, timestamp: timestamp + durationMs / 1000 })
}
async function screenshot(name) {
  const result = await cdp('Page.captureScreenshot', { format: 'png' })
  writeFileSync(resolve(artifacts, name), Buffer.from(result.data, 'base64'))
}
async function checkTerminalLayout(label) {
  const layout = await evaluate(`(() => {
    const output = document.querySelector('.terminal-output');
    const screen = document.querySelector('.terminal-screen').getBoundingClientRect();
    const input = document.querySelector('#terminal-command').getBoundingClientRect();
    const row = document.querySelector('.terminal-input-row').getBoundingClientRect();
    const shortcuts = document.querySelector('.terminal-shortcuts').getBoundingClientRect();
    const panel = document.querySelector('.content-panel').getBoundingClientRect();
    return { outputRatio: output.clientHeight / screen.height, font: parseFloat(getComputedStyle(output).fontSize),
      inputWidth: input.width, rowHeight: row.height, shortcutsHeight: shortcuts.height,
      panelLeft: panel.left, panelRight: panel.right, width: innerWidth,
      legacyChrome: !!document.querySelector('.terminal-banner, .terminal-status, .terminal-input-hint'),
      tabs: !!document.querySelector('.terminal-tabs') };
  })()`)
  assert.ok(layout.outputRatio >= 0.55, label + ': the output must retain most of the screen')
  assert.ok(layout.font >= 15, label + ': terminal text must remain readable')
  assert.ok(layout.inputWidth >= 120, label + ': leave enough room to type')
  assert.ok(layout.rowHeight <= 76 && layout.shortcutsHeight <= 64, label + ': compact input and one shortcut row')
  assert.ok(layout.panelLeft >= -1 && layout.panelRight <= layout.width + 1, label + ': panel stays in the viewport')
  assert.equal(layout.legacyChrome, false, label + ': no redundant banners or status bars')
  assert.equal(layout.tabs, false, label + ': no empty tab strip')
}
async function checkAudioBubble(width, height) {
  const camera = new PerspectiveCamera(overviewView.fov, width / height, 0.1, 400)
  camera.position.set(...overviewView.position)
  camera.lookAt(...overviewView.target)
  camera.updateMatrixWorld()
  const point = new Vector3(speakerPosition[0], speakerPosition[1] + 1, speakerPosition[2]).project(camera)
  const expectedX = Math.max(48, Math.min(width - 48, (point.x + 1) * width / 2))
  const expectedY = (1 - point.y) * height / 2
  const box = await evaluate('(() => {const r=document.querySelector("#audio-access").getBoundingClientRect();return {left:r.left,right:r.right,bottom:r.bottom,center:(r.left+r.right)/2}})()')
  assert.ok(Math.abs(box.center - expectedX) < 2, 'AUDIO must follow the speaker horizontally')
  assert.ok(Math.abs(expectedY - box.bottom - 34) < 2, 'AUDIO must remain 34px above the speaker')
  assert.ok(box.left >= 0 && box.right <= width, 'AUDIO must stay inside the viewport')
}

try {
  // Attendre notre propre serveur Vite avant de lancer le navigateur.
  let ready = false
  for (let attempt = 0; attempt < 60; attempt++) {
    try { ready = (await fetch(siteUrl)).ok } catch {}
    if (ready) break
    await delay(200)
  }
  assert.ok(ready, 'Vite did not start')
  browser = spawn(chromePath, ['--headless=new', '--remote-debugging-port=9238', `--user-data-dir=${resolve(artifacts, 'browser-profile-' + Date.now())}`, '--no-first-run', '--no-default-browser-check', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'pipe', windowsHide: true })
  // Conserver une sortie bornée pour diagnostiquer les échecs de démarrage en CI.
  for (const stream of [browser.stdout, browser.stderr]) stream.on('data', chunk => { browserLog = (browserLog + chunk.toString()).slice(-100000) })
  browser.on('error', error => { browserError = error })
  const targets = await waitForJson('http://127.0.0.1:9238/json')
  socket = new WebSocket(targets.find((target) => target.type === 'page').webSocketDebuggerUrl)
  await new Promise((done) => socket.addEventListener('open', done, { once: true }))
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data)
    if (message.id) {
      const request = pending.get(message.id)
      pending.delete(message.id)
      if (message.error) request?.reject(new Error(message.error.message))
      else request?.resolve(message.result)
    }
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails)
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') errors.push(message.params.args)
    if (message.method === 'Log.entryAdded' && /WebGL|Framebuffer|texStorage|GL_INVALID/i.test(message.params.entry.text)) {
      gpuWarnings.push(message.params.entry)
      writeFileSync(resolve(artifacts, 'gpu-log.json'), JSON.stringify({ entries: gpuWarnings, readbackPerformanceWarnings: gpuWarnings.filter(isReadbackPerformanceWarning) }, null, 2))
    }
  })
  await cdp('Runtime.enable')
  await cdp('Page.enable')
  await cdp('Log.enable')
  console.log('Browser ready: connected to Chrome DevTools')
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: '(' + installGpuProbe.toString() + ')()' })
  if (production) await cdp('Page.addScriptToEvaluateOnNewDocument', { source: '(' + installResourceProbe.toString() + ')()' })
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  await cdp('Page.navigate', { url: siteUrl })
  await waitForExpression('!!document.querySelector("canvas")', 60000)
  await delay(1800)
  assert.ok(await evaluate('!!document.querySelector("canvas")'), '3D canvas missing')
  assert.ok(await evaluate('document.documentElement.scrollHeight <= window.innerHeight'), 'Desktop should fit the viewport')
  assert.ok(await evaluate('!document.querySelector("footer, #content, #skills, #contact")'), 'No below-scene content')
  await screenshot('overview.png')
  const initialGpu = await checkGpu('desktop overview')
  assert.ok(initialGpu.allocations.some(a => a.width === 2048 && a.height === 2048), 'Desktop shadow target must really be 2048 square')
  await checkAccessibility('overview')
  console.log('PASS: overview GPU and accessibility')

  // Clic réel par raycast sur l'écran du terminal, depuis la caméra de vue d'ensemble.
  const camera = new PerspectiveCamera(overviewView.fov, 1440 / 900, 0.1, 240)
  camera.position.set(...overviewView.position)
  camera.lookAt(...overviewView.target)
  camera.updateMatrixWorld()
  const point = new Vector3(terminalPosition[0], 2.05, terminalPosition[2] + 0.15).project(camera)
  const click = { x: (point.x + 1) * 720, y: (1 - point.y) * 450, button: 'left', clickCount: 1 }
  const terminalClip = { x: Math.floor(click.x - 45), y: Math.floor(click.y - 35), width: 90, height: 130, scale: 1 }
  const normalTerminalFrame = await cdp('Page.captureScreenshot', { format: 'png', clip: terminalClip })
  const normalFrame = await cdp('Page.captureScreenshot', { format: 'png' })
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: click.x, y: click.y })
  await delay(150)
  assert.ok(await evaluate('document.querySelector(".scene").classList.contains("terminal-hovered")'), 'Terminal hover should activate')
  const hoverFrame = await cdp('Page.captureScreenshot', { format: 'png' })
  assert.notEqual(hoverFrame.data, normalFrame.data, 'Hover must visibly change the rendered terminal')
  await screenshot('terminal-hover.png')
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 20, y: 300 })
  await delay(150)
  assert.ok(await evaluate('!document.querySelector(".scene").classList.contains("terminal-hovered")'), 'Terminal highlight should clear on pointer leave')
  // Le boîtier doit aussi réagir, indépendamment de l'écran lumineux.
  const casing = new Vector3(terminalPosition[0] + Math.sin(0.35) * 0.34, 0.9, terminalPosition[2] + Math.cos(0.35) * 0.34).project(camera)
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: (casing.x + 1) * 720, y: (1 - casing.y) * 450 })
  await delay(150)
  assert.ok(await evaluate('document.querySelector(".scene").classList.contains("terminal-hovered")'), 'Terminal casing hover should activate')
  await screenshot('terminal-casing-hover.png')
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: click.x, y: click.y })
  await delay(80)
  await mouseClick(click)
  await delay(1600)
  assert.equal(await evaluate('document.querySelector("dialog").open'), true, 'Mesh click should open PROJECTS')
  await screenshot('projects.png')
  await checkTerminalLayout('desktop terminal')
  await checkAccessibility('projects')
  assert.ok(await evaluate('!document.querySelector(".scene").classList.contains("terminal-hovered")'), 'Hover must clear while PROJECTS is open')
  await evaluate('document.querySelectorAll(".terminal-shortcuts button")[2].click()')
  await delay(80)
  assert.equal(await evaluate('document.querySelector("#terminal-output-title").textContent'), 'Informations de session')
  await evaluate('document.querySelectorAll(".terminal-shortcuts button")[1].click()')
  await delay(80)
  assert.equal(await evaluate('document.querySelector("#terminal-output-title").textContent'), 'Répertoire des projets')
  // Saisie clavier réelle, exécution partagée des commandes et affichage du texte échappé.
  async function typeCommand(command) {
    await evaluate('document.querySelector("#terminal-command").focus()')
    await cdp('Input.insertText', { text: command })
    await key('Enter')
  }
  await typeCommand(' HELP ')
  assert.equal(await evaluate('document.querySelector("#terminal-output-title").textContent'), 'Commandes disponibles')
  await typeCommand('<img src=x onerror=alert(1)>')
  assert.ok(await evaluate('!!document.querySelector(".terminal-error") && !document.querySelector(".terminal-response img")'))
  await typeCommand('clear')
  assert.equal(await evaluate('document.querySelectorAll(".terminal-response").length'), 0)
  assert.equal(await evaluate('document.activeElement.id'), 'terminal-command')
  await typeCommand('session')
  assert.equal(await evaluate('document.querySelector("#terminal-output-title").textContent'), 'Informations de session')
  await typeCommand('projects')
  await evaluate('document.querySelector(".project-directory button").click()')
  assert.equal(await evaluate('document.querySelector("#project-page-title").textContent'), 'Emplacement 01')
  await typeCommand('project 02')
  assert.equal(await evaluate('document.querySelectorAll(".project-tab").length'), 2)
  await typeCommand('project 01')
  assert.equal(await evaluate('document.querySelectorAll(".project-tab").length'), 2, 'Reusing a project must not duplicate tabs')
  await screenshot('terminal-project-tab.png')
  await checkAccessibility('project tab')
  // Maj+Tab doit revenir au formulaire visible, sans atteindre les raccourcis masqués de la console.
  await evaluate('document.querySelector(".panel-close").focus()')
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 })
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 })
  assert.equal(await evaluate('document.activeElement.getAttribute("aria-label")'), 'Exécuter la commande')
  await evaluate('document.querySelector(".project-tab button[aria-label]").click()')
  await typeCommand('session')
  await screenshot('terminal-commands.png')
  await key('Escape')
  assert.equal(await evaluate('document.querySelector("dialog").open'), false)
  assert.equal(await evaluate('document.activeElement.id'), 'terminal-projects')
  await delay(1400)
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 20, y: 300 })
  await delay(150)
  const restoredFrame = await cdp('Page.captureScreenshot', { format: 'png', clip: terminalClip })
  assert.equal(restoredFrame.data, normalTerminalFrame.data, 'Closing from a mesh click must restore the unhighlighted overview')

  // Activation clavier, maintien du focus dans le dialogue et retour au lien de menu déclencheur.
  await evaluate('document.querySelector("#nav-projects").focus()')
  await key('Enter')
  assert.equal(await evaluate('document.querySelector("dialog").open'), true)
  await key('Tab')
  assert.ok(await evaluate('document.querySelector("dialog").contains(document.activeElement)'))
  await key('Escape')
  assert.equal(await evaluate('document.activeElement === document.querySelector("#nav-projects")'), true)

  await evaluate('document.querySelector("#nav-projects").click()')
  assert.equal(await evaluate('document.querySelectorAll(".terminal-response").length'), 1, 'Reopening resets history')
  await typeCommand('exit')
  assert.equal(await evaluate('document.querySelector("dialog").open'), false, 'exit should close the dialog')
  assert.equal(await evaluate('document.activeElement.id'), 'nav-projects')

  // Raycasts réels sur la carte imprimée SKILLS et la boîte aux lettres UPLINK.
  await delay(1400)
  for (const section of ['skills', 'contact']) {
    await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 20, y: 300 })
    await delay(150)
    const beforeHover = await cdp('Page.captureScreenshot', { format: 'png' })
    const position = terminalPositions[section]
    const projected = new Vector3(position[0], 2.05, position[2] + 0.15).project(camera)
    const target = { x: (projected.x + 1) * 720, y: (1 - projected.y) * 450, button: 'left', clickCount: 1 }
    await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: target.x, y: target.y })
    await delay(150)
    assert.ok(await evaluate('document.querySelector(".scene").classList.contains("terminal-hovered")'), section + ' hover')
    const afterHover = await cdp('Page.captureScreenshot', { format: 'png' })
    assert.notEqual(afterHover.data, beforeHover.data, section + ' must visibly highlight')
    await mouseClick(target)
    await delay(1600)
    assert.equal(await evaluate('document.querySelector("dialog").open'), true, section + ' mesh click')
    assert.ok((await evaluate('document.querySelector("#projects-title").textContent')).includes(section === 'skills' ? 'SKILLS' : 'UPLINK'))
    await screenshot(section + '.png')
    await checkAccessibility(section)
    await key('Escape')
    assert.equal(await evaluate('document.activeElement.id'), 'nav-' + section)
    await delay(1400)
  }

  // Bulles compactes de vue d'ensemble : les masquer à chaque vue rapprochée et restituer le focus.
  const bubbleSize = await evaluate('(() => { const r = document.querySelector("#terminal-projects").getBoundingClientRect(); return { width: r.width, height: r.height } })()')
  assert.ok(bubbleSize.width <= 160 && bubbleSize.height <= 56, 'PROJECTS callout should remain compact')
  for (const section of ['projects', 'skills', 'contact']) {
    await evaluate('document.querySelector("#terminal-' + section + '").focus()')
    await key('Enter')
    assert.equal(await evaluate('getComputedStyle(document.querySelector(".scene-callouts")).display'), 'none', 'Callouts hidden during close-up')
    await key('Escape')
    assert.notEqual(await evaluate('getComputedStyle(document.querySelector(".scene-callouts")).display'), 'none')
    assert.equal(await evaluate('document.activeElement.id'), 'terminal-' + section)
  }

  // Un cadrage large doit conserver le prolongement du bâtiment droit.
  await delay(1500)
  await checkAudioBubble(1440, 900)
  // Raycast réel sur la face avant du haut-parleur mural surélevé.
  const speakerPoint = new Vector3(speakerPosition[0] + 0.6, speakerPosition[1], speakerPosition[2]).project(camera)
  const speakerClick = { x: (speakerPoint.x + 1) * 720, y: (1 - speakerPoint.y) * 450, button: 'left', clickCount: 1 }
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: speakerClick.x, y: speakerClick.y })
  await mouseClick(speakerClick)
  await waitForExpression('document.querySelector(".audio-player").open')
  assert.ok(await evaluate('!document.querySelector("audio")'), 'No track may be invented or loaded before it is configured')
  await checkAccessibility('audio player without track')
  await screenshot('audio-player.png')
  await key('Tab')
  assert.ok(await evaluate('document.querySelector(".audio-player").contains(document.activeElement)'), 'Native audio dialog keeps keyboard focus')
  await key('Escape')
  assert.equal(await evaluate('document.activeElement.id'), 'audio-access')
  await key('Enter')
  assert.equal(await evaluate('document.querySelector(".audio-player").open'), true, 'AUDIO works by keyboard')
  await evaluate('document.querySelector(".audio-player__close").click()')
  assert.equal(await evaluate('document.body.style.overflow'), '')
  // Clics sur les géométries réelles : chute unique du câble, interrupteurs réutilisables et mouvements finis.
  for (const { id, position } of DISCOVERIES) {
    console.log('Discovery: testing real 3D click on ' + id)
    // Effacer le survol précédent et attendre sa propagation avant de viser un autre objet.
    await evaluate('document.activeElement?.blur()')
    await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 300 })
    await waitForExpression('!document.querySelector(".scene").classList.contains("terminal-hovered")')
    const target = new Vector3(...position)
    if (id === 'cable') target.add(new Vector3(Math.sin(CABLE_MOTION.initialAngle) * 3.55, -Math.cos(CABLE_MOTION.initialAngle) * 3.55, 0))
    else if (id === 'lamp') target.add(new Vector3(-1.1, -0.03, 0))
    target.project(camera)
    const click = { x: (target.x + 1) * 720, y: (1 - target.y) * 450, button: 'left', clickCount: 1 }
    assert.ok(await evaluate(`document.elementFromPoint(${click.x}, ${click.y})?.tagName === 'CANVAS'`), id + ': HTML must not cover the 3D click target')
    await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: click.x, y: click.y })
    // Le raycast et le survol doivent être traités avant l'appui, même sur un GPU CI lent.
    await waitForExpression('document.querySelector(".scene").classList.contains("terminal-hovered")')
    if (id === 'lamp') {
      // Contrôle négatif : la bibliothèque doit toujours refuser un appui long.
      await evaluate('window.__discoveryInput = []; for (const type of ["pointerdown", "pointerup"]) document.querySelector("canvas").addEventListener(type, event => window.__discoveryInput.push({type: event.type, timeStamp: event.timeStamp}), true)')
      await mouseClick(click, 400)
      assert.equal(await evaluate('document.querySelector("#discover-lamp").getAttribute("aria-pressed")'), 'false', 'A 400ms long press must not toggle the lamp')
    }
    // Le clic reste court même avec 400 ms de latence artificielle entre commandes.
    await mouseClick(click, 50, id === 'lamp' ? 400 : 0)
    const attribute = id === 'cable' ? 'aria-disabled' : 'aria-pressed'
    const expected = id === 'beacon' ? 'false' : 'true'
    await waitForExpression('document.querySelector("#discover-' + id + '").getAttribute("' + attribute + '") === "' + expected + '"')
    if (id === 'lamp') {
      const input = await evaluate('window.__discoveryInput')
      writeFileSync(resolve(artifacts, 'discovery-input.json'), JSON.stringify(input, null, 2))
      assert.equal(input.length, 4, 'Both real pointer gestures must reach the canvas')
      assert.ok(Math.abs(input[1].timeStamp - input[0].timeStamp - 400) < 2, 'Long press duration must reach the browser unchanged')
      assert.ok(Math.abs(input[3].timeStamp - input[2].timeStamp - 50) < 2, 'Short click duration must survive CDP transport latency')
      console.log('PASS: long press rejected; 50ms click accepted despite 400ms transport delay')
    }
    console.log('PASS: real 3D click on ' + id)
    await delay(id === 'cable' ? CABLE_MOTION.duration * 1000 + 400 : 3200)
    await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 300 })
    await delay(100)
    const settled = await checkGpu('settled discovery ' + id)
    if (id === 'cable') {
      await evaluate('document.querySelector("#discover-cable").click()')
      await delay(400)
      assert.equal((await checkGpu('repeat cable')).draws, settled.draws, 'The cable must not drop twice')
    } else {
      for (const on of id === 'lamp' ? [false, true] : [true, false, true]) {
        await evaluate('document.querySelector("#discover-' + id + '").focus()')
        await key('Enter')
        assert.equal(await evaluate('document.querySelector("#discover-' + id + '").getAttribute("aria-pressed")'), String(on), 'Keyboard light switch ' + id)
        await delay(1800)
      }
      const idleLight = await checkGpu('settled switch ' + id)
      await delay(300)
      assert.equal((await checkGpu('idle switch ' + id)).draws, idleLight.draws, 'Light switches must settle: ' + id)
    }
  }
  // L'accès clavier reste volontairement discret avant de recevoir le focus.
  await evaluate('document.querySelector("#discover-lamp").focus()')
  assert.ok(await evaluate('document.querySelector(".discovery-controls").getBoundingClientRect().width > 100'), 'Keyboard discovery controls must become visible on focus')
  await checkAccessibility('discoveries keyboard controls')
  await key('Tab')
  assert.equal(await evaluate('document.activeElement.id'), 'discover-cable')
  await evaluate('document.activeElement.blur()')
  await screenshot('discoveries-settled.png')
  console.log('Viewport: validating wide overview at 2560x1080')
  await cdp('Emulation.setDeviceMetricsOverride', { width: 2560, height: 1080, deviceScaleFactor: 1, mobile: false })
  await delay(1500)
  await checkAudioBubble(2560, 1080)
  await screenshot('wide-overview.png')
  await checkGpu('wide overview and all interactions')
  if (production) await checkBrowserEndurance({ cdp, evaluate, delay, artifacts, checkGpu })
  console.log('Viewport: validating mobile, reduced motion and fallback scenarios')

  // Mobile, mouvement réduit, fermeture/réouverture rapide et accès HTML sans 3D.
  await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await delay(100)
  await screenshot('mobile-overview.png')
  assert.ok(await evaluate('document.querySelector(".mobile-explorer").getBoundingClientRect().height <= 108'), 'Mobile selector must leave the panorama visible')
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".mobile-explorer")).backgroundColor'), 'rgba(0, 0, 0, 0)', 'Mobile selector background must stay transparent')
  assert.ok(await evaluate('Array.from(document.querySelectorAll(".mobile-explorer__locations button")).every(button => { const r = button.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.height >= 44 })'), 'Mobile destinations must fit and retain touch targets')
  assert.ok(await evaluate('document.documentElement.scrollHeight <= window.innerHeight'), 'Mobile should fit the viewport')
  for (const section of ['projects', 'skills', 'contact']) {
    await evaluate('document.querySelector("#mobile-' + section + '").click()')
    await delay(150)
    assert.equal(await evaluate('document.querySelector("dialog").open'), false, 'Selecting a location must not open content')
    assert.equal(await evaluate('document.querySelector("#mobile-' + section + '").getAttribute("aria-pressed")'), 'true')
    await screenshot('mobile-location-' + section + '.png')
  }
  await checkAccessibility('mobile exploration')
  await evaluate('document.querySelector("#mobile-projects").click()')
  await evaluate('document.querySelector("#mobile-consult").click()')
  await delay(100)
  assert.equal(await evaluate('document.querySelector("dialog").open'), true)
  await screenshot('mobile-projects.png')
  await checkTerminalLayout('mobile terminal')
  await checkAccessibility('mobile projects')
  assert.ok(await evaluate('document.querySelector(".terminal-output").scrollWidth <= document.querySelector(".terminal-output").clientWidth'), 'Terminal output should not overflow horizontally on mobile')
  await evaluate('document.querySelector(".terminal-output").scrollTop = document.querySelector(".terminal-output").scrollHeight')
  assert.ok(await evaluate('document.querySelector(".panel-close").getBoundingClientRect().top >= 0'), 'Close control must remain visible when terminal output scrolls')
  await evaluate('document.querySelector(".panel-close").click()')
  await delay(80)
  await evaluate('document.querySelector("#nav-projects").click()')
  await key('Escape')
  assert.equal(await evaluate('document.body.style.overflow'), '')
  assert.ok(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'), 'Horizontal overflow')
  for (const [width, height] of [[320, 568], [768, 1024], [900, 420]]) {
    await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: width < 700 })
    await delay(300)
    for (const section of ['projects', 'skills', 'contact']) {
      await evaluate('document.querySelector("#nav-' + section + '").click()')
      if (section === 'projects') await checkTerminalLayout('terminal ' + width + 'x' + height)
      assert.ok(await evaluate('document.querySelector("dialog").scrollWidth <= innerWidth && document.documentElement.scrollWidth <= innerWidth'), section + ' fits ' + width)
      assert.ok(await evaluate('document.querySelector(".panel-close").getBoundingClientRect().bottom <= innerHeight'), 'Close control fits')
      await checkAccessibility(width + ' ' + section)
      await key('Escape')
    }
    await checkGpu('viewport ' + width + 'x' + height)
  }
  // Le rendu à la demande doit cesser de dessiner une fois les interactions terminées.
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 300 })
  await delay(1800)
  const idle = await checkGpu('before idle')
  await delay(1000)
  assert.equal((await checkGpu('after idle')).draws, idle.draws, 'Idle scene must stop GPU draws')
  const unexpectedGpuWarnings = gpuWarnings.filter(entry => !isReadbackPerformanceWarning(entry))
  assert.deepEqual(unexpectedGpuWarnings, [], 'Unexpected GPU diagnostics: ' + JSON.stringify(unexpectedGpuWarnings))
  // Une allocation isolée volontairement invalide vérifie que la sonde détecte l'ancienne catégorie d'erreur.
  await evaluate('(() => { const gl = document.createElement("canvas").getContext("webgl2"); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 0, 0) })()')
  const negative = await evaluate('window.__gpu.snapshot()')
  assert.throws(() => assertGpuHealthy(assert, negative, 'negative control'))
  assert.ok(negative.faults.some(fault => fault.width === '0'), 'Probe must catch zero dimensions')
  // Recharger crée un contexte et une sonde propres après le contrôle négatif volontaire.
  await cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 568, deviceScaleFactor: 2, mobile: true })
  await cdp('Page.navigate', { url: siteUrl })
  await waitForExpression('!!document.querySelector("canvas")')
  await delay(1500)
  const clean = await checkGpu('fresh page')
  assert.ok(clean.allocations.some(a => a.width === 1024 && a.height === 1024), 'Compact shadow target must be 1024 square')
  assert.ok(await evaluate('document.querySelector("canvas").width <= innerWidth * 1.01'), 'Compact DPR bounded to one')
  await evaluate('document.querySelector("canvas").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext()')
  await waitForExpression('!!document.querySelector(".scene-fallback")')
  assert.ok(await evaluate('(() => { const status = document.querySelector(".scene-fallback").getBoundingClientRect(); return status.bottom < document.querySelector(".terminal-access").getBoundingClientRect().top && status.right <= innerWidth })()'), 'Fallback message must fit above callouts at 320px')
  for (const section of ['projects', 'skills', 'contact']) {
    await evaluate('document.querySelector("#nav-' + section + '").click()')
    assert.equal(await evaluate('document.querySelector("dialog").open'), true, section + ' survives context loss')
    await key('Escape')
  }
  await cdp('Fetch.enable', { patterns: [{ urlPattern: '*WorkshopScene*', requestStage: 'Request' }] })
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data)
    if (message.method === 'Fetch.requestPaused') cdp('Fetch.failRequest', { requestId: message.params.requestId, errorReason: 'Failed' })
  })
  const reloaded = waitForPageLoad()
  await cdp('Page.reload', { ignoreCache: true })
  await reloaded
  await waitForExpression('!!document.querySelector("#nav-projects")')
  await waitForExpression('!!document.querySelector(".scene-fallback")')
  await evaluate('document.querySelector("#nav-projects").click()')
  await delay(100)
  assert.equal(await evaluate('document.querySelector("dialog").open'), true, 'HTML navigation must work when 3D fails')
  await key('Escape')
  for (const section of ['skills', 'contact']) {
    await evaluate('document.querySelector("#nav-' + section + '").focus()')
    await key('Enter')
    assert.equal(await evaluate('document.querySelector("dialog").open'), true, section + ' HTML fallback')
    await screenshot('mobile-fallback-' + section + '.png')
    await key('Escape')
    assert.equal(await evaluate('document.activeElement.id'), 'nav-' + section)
  }
  assert.ok(!/file watcher error|EBUSY/.test(serverLog), 'Vite must not watch locked Chrome profile files: ' + serverLog)
  assert.equal(errors.length, 0, JSON.stringify(errors))
  // Une API graphique absente se distingue d'un module JS non chargé ou d'une perte de contexte.
  await cdp('Fetch.disable')
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      return /webgl/.test(type) ? null : original.call(this, type, ...args);
    };
  })()` })
  await cdp('Page.navigate', { url: siteUrl })
  await waitForExpression('!!document.querySelector(".scene-fallback")')
  for (const section of ['projects', 'skills', 'contact']) {
    await evaluate('document.querySelector("#nav-' + section + '").click()')
    assert.equal(await evaluate('document.querySelector("dialog").open'), true, section + ' works without WebGL')
    await key('Escape')
  }
  // Three.js journalise l'échec volontaire de son constructeur avant sa capture par la frontière d'erreur.
  assert.ok(errors.every(error => Array.isArray(error) && error.some(arg => String(arg.value).includes('Error creating WebGL context'))), 'Unexpected error during no-WebGL test: ' + JSON.stringify(errors))
  await checkAccessibility('no WebGL fallback')
  await screenshot('no-webgl.png')
  console.log('PASS: real GPU, idle rendering, finite cable drop, repeatable lamp/beacon switches, context loss, axe, six viewport sizes, terminal/map/mailbox interactions and fallback. Mode: ' + (production ? 'production ' + base : 'development'))
} catch (error) {
  if (socket?.readyState === WebSocket.OPEN) await screenshot('failure.png').catch(() => {})
  writeFileSync(resolve(artifacts, 'failure.json'), JSON.stringify({ message: String(error), chromePath, browserLog, browserExitCode: browser?.exitCode, errors, gpuWarnings, serverLog, page: socket?.readyState === WebSocket.OPEN ? await evaluate('({url:location.href,html:document.body.innerHTML})').catch(String) : null }, null, 2))
  throw error
} finally {
  if (socket?.readyState === WebSocket.OPEN) {
    await cdp('Browser.close').catch(() => {})
    socket.close()
  }
  browser?.kill()
  server.kill()
}
