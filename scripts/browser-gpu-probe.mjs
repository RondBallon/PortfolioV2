// Installée avant le code applicatif dans un navigateur réel. Jamais intégrée au site livré.
export function installGpuProbe() {
  const contexts = new Set()
  const faults = []
  const allocations = []
  let draws = 0
  let checks = 0
  let lost = 0
  const record = fault => { if (faults.length < 40) faults.push(fault) }
  const originalGetContext = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (...args) {
    const context = originalGetContext.apply(this, args)
    if (context && /^(webgl2?|experimental-webgl)$/.test(args[0]) && !contexts.has(context)) {
      contexts.add(context)
      this.addEventListener('webglcontextlost', () => { lost++ })
    }
    return context
  }
  for (const Type of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!Type) continue
    const proto = Type.prototype
    for (const [method, widthIndex, heightIndex] of [
      ['texStorage2D', 3, 4], ['texStorage3D', 3, 4],
      ['renderbufferStorage', 2, 3], ['renderbufferStorageMultisample', 3, 4],
      ['texImage2D', 3, 4],
    ]) {
      const original = proto[method]
      if (!original) continue
      proto[method] = function (...args) {
        // La surcharge de texImage2D recevant une image ne fournit pas de dimensions explicites.
        if (method !== 'texImage2D' || args.length === 9) {
          const width = args[widthIndex], height = args[heightIndex]
          if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) record({ method, width: String(width), height: String(height) })
          if (allocations.length < 1000) allocations.push({ method, width, height, format: args[method === 'renderbufferStorage' ? 1 : 2] })
        }
        return original.apply(this, args)
      }
    }
    for (const method of ['clear', 'drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
      const original = proto[method]
      if (!original) continue
      proto[method] = function (...args) {
        if (!this.isContextLost()) {
          checks++
          const status = this.checkFramebufferStatus(this.FRAMEBUFFER)
          if (status !== this.FRAMEBUFFER_COMPLETE) record({ method, framebuffer: status })
          if (method !== 'clear') draws++
        }
        return original.apply(this, args)
      }
    }
  }
  window.__gpu = {
    snapshot() {
      const errors = []
      for (const gl of contexts) {
        if (gl.isContextLost()) continue
        for (let n = 0; n < 32; n++) {
          const code = gl.getError()
          if (code === gl.NO_ERROR) break
          errors.push(code)
        }
      }
      errors.forEach(code => record({ getError: code }))
      return { faults: [...faults], allocations: [...allocations], contexts: contexts.size, draws, checks, lost }
    },
  }
}

export function assertGpuHealthy(assert, snapshot, label) {
  assert.ok(snapshot.contexts > 0, label + ': no real WebGL context')
  assert.ok(snapshot.draws > 0 && snapshot.checks > 0, label + ': no GPU draws checked')
  assert.deepEqual(snapshot.faults, [], label + ': ' + JSON.stringify(snapshot.faults))
  assert.equal(snapshot.lost, 0, label + ': unexpected context loss')
}
