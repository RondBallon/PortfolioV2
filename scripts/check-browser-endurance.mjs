import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Budget fixe après échauffement, indépendant du dernier relevé qui pourrait déjà contenir une fuite.
function assertStable(baseline, current) {
  const budget = Math.max(3 * 1024 * 1024, baseline.heap.usedSize * 0.1)
  assert.ok(current.heap.usedSize - baseline.heap.usedSize <= budget, 'Retained JS heap exceeded the fixed warm-up budget')
  assert.ok(current.dom.nodes <= baseline.dom.nodes + 8, 'Retained DOM nodes are growing')
  assert.ok(current.dom.jsEventListeners <= baseline.dom.jsEventListeners + 8, 'DOM listeners are growing')
  assert.equal(current.dom.documents, baseline.dom.documents, 'Documents must not accumulate')
  for (const [kind, count] of Object.entries(current.gpu)) assert.ok(count <= baseline.gpu[kind], 'Live WebGL ' + kind + ' objects are growing')
}

export async function checkBrowserEndurance({ cdp, evaluate, delay, artifacts, checkGpu }) {
  const report = { phase: 'initialisation', cycles: 0, animatedCycles: 0, reducedMotionCycles: 0, samples: [], budgets: { heap: 'max(3 MiB, 10% of warmed baseline)', domNodes: 8, domListeners: 8, gpuGrowth: 0 } }
  const save = () => writeFileSync(resolve(artifacts, 'endurance.json'), JSON.stringify(report, null, 2))
  const cycleSource = `async (index) => {
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    const click = selector => {
      const element = document.querySelector(selector);
      if (!element) throw new Error('Missing stress control: ' + selector);
      element.click();
    };
    const section = ['projects', 'skills', 'contact'][index % 3];
    click('#nav-' + section);
    await frame();
    if (!document.querySelector('.content-panel').open) throw new Error('Content did not open');
    const input = document.querySelector('#terminal-command');
    input.value = 'project 01';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('.terminal-input-row').requestSubmit();
    await frame();
    if (!document.querySelector('.terminal-project-page')) throw new Error('Project tab missing');
    click('.terminal-project-page button');
    await Promise.resolve();
    click('.panel-close');
    await frame();
    click('#audio-access');
    await frame();
    if (!document.querySelector('.audio-player').open) throw new Error('Audio did not open');
    click('.audio-player__close');
    await frame();
    click('#discover-lamp'); click('#discover-beacon');
    await frame();
    click('#discover-lamp'); click('#discover-beacon'); click('#discover-cable');
    await frame();
    if (document.querySelector('dialog[open]') || document.querySelector('.terminal-screen')) throw new Error('Session was retained after closing');
  }`
  // Réutiliser le même script compilé : des sources Runtime.evaluate différentes peuvent
  // retenir des métadonnées de compilation/débogage et imiter une petite fuite applicative.
  // Chaque cycle attend sept images réelles ; le rendu logiciel CI peut dépasser dix secondes.
  const cycle = () => evaluate('window.__runEnduranceCycle()', 60000)
  async function sample(label) {
    await delay(250)
    await cdp('HeapProfiler.collectGarbage')
    await cdp('HeapProfiler.collectGarbage')
    const value = { label, cycles: report.cycles, heap: await cdp('Runtime.getHeapUsage'), dom: await cdp('Memory.getDOMCounters'), gpu: await evaluate('window.__resources.snapshot()') }
    report.samples.push(value)
    save()
    return value
  }
  try {
    await evaluate('window.__runEnduranceCycle = (() => { let index = 0; const run = ' + cycleSource + '; return () => run(index++); })(); true')
    await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
    report.phase = 'échauffement animé'
    console.log('Endurance: warming 12 animated cycles')
    // Exécuter les animations réelles et leurs interruptions avant les lots mesurés.
    for (let index = 0; index < 12; index++) await cycle(index)
    await delay(1800)
    await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await delay(100)
    report.phase = 'échauffement réduit'
    console.log('Endurance: warming 24 reduced-motion cycles')
    // Échauffer toutes les poses, textures, variantes de shaders et dialogues natifs avant la mesure.
    for (let index = 0; index < 24; index++) await cycle(index)
    const baseline = await sample('warmed baseline')
    report.phase = 'contrôles négatifs'
    console.log('Endurance: warmed baseline captured; checking deliberate leaks')
    // Vérifier la détection d'un objet natif non libéré, puis le supprimer avant les mesures réelles.
    await evaluate('window.__enduranceBuffer = document.querySelector("canvas").getContext("webgl2").createBuffer()')
    const negative = { ...baseline, gpu: await evaluate('window.__resources.snapshot()') }
    assert.throws(() => assertStable(baseline, negative), /Live WebGL Buffer/)
    await evaluate('document.querySelector("canvas").getContext("webgl2").deleteBuffer(window.__enduranceBuffer); delete window.__enduranceBuffer')
    assertStable(baseline, { ...baseline, gpu: await evaluate('window.__resources.snapshot()') })
    await evaluate('window.__enduranceHeapLeak = new Array(2 * 1024 * 1024).fill(7); true')
    await cdp('HeapProfiler.collectGarbage')
    const negativeHeap = await cdp('Runtime.getHeapUsage')
    report.negativeHeapUsedSize = negativeHeap.usedSize
    assert.throws(() => assertStable(baseline, { ...baseline, heap: negativeHeap }), /Retained JS heap/)
    await evaluate('delete window.__enduranceHeapLeak')
    report.negativeControls = { webglBuffer: true, jsHeap: true }
    for (let batch = 0; batch < 6; batch++) {
      report.phase = 'lot ' + (batch + 1)
      console.log('Endurance: starting batch ' + (batch + 1) + '/6 (50 cycles)')
      const reduced = batch % 2 === 1
      await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] })
      await delay(100)
      // Une seule évaluation CDP par lot évite d'accumuler les métadonnées de script de l'inspecteur
      // à chaque cycle. Chaque action d'interface attend toujours de vraies images du navigateur.
      await evaluate('(async () => { for (let index = 0; index < 50; index++) await window.__runEnduranceCycle(); })()', 300000)
      report.cycles += 50
      if (reduced) report.reducedMotionCycles += 50
      else report.animatedCycles += 50
      // Attendre la fin de la dernière animation caméra/lumière pour comparer le même état de vue d'ensemble.
      if (!reduced) await delay(1800)
      const current = await sample('batch ' + (batch + 1))
      assertStable(baseline, current)
      await checkGpu('endurance ' + report.cycles + ' cycles')
      console.log('Endurance: ' + report.cycles + '/300 cycles, retained JS heap ' + (current.heap.usedSize / 1048576).toFixed(2) + ' MiB')
    }
    const before = await checkGpu('endurance idle before')
    await delay(1000)
    assert.equal((await checkGpu('endurance idle after')).draws, before.draws, 'Endurance must return to idle rendering')
    report.passed = true
    report.phase = 'terminé'
    console.log('PASS endurance: 300 desktop cycles, warmed JS heap/DOM budgets, stable live WebGL objects, negative control and idle rendering')
  } catch (error) {
    report.failure = String(error)
    throw error
  } finally {
    save()
    try {
      await evaluate('if (window.__enduranceBuffer) document.querySelector("canvas").getContext("webgl2").deleteBuffer(window.__enduranceBuffer); delete window.__enduranceBuffer; delete window.__runEnduranceCycle; delete window.__enduranceHeapLeak; true')
    } catch (error) {
      report.cleanupFailure = String(error)
      save()
      // Conserver l'échec initial ; une seconde erreur reste inscrite dans le rapport.
      if (!report.failure) throw error
    } finally {
      await cdp('Emulation.setEmulatedMedia', { features: [] })
    }
  }
}
