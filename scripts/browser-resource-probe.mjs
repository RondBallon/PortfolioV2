// Compteurs de ressources natives uniquement. Les métadonnées WeakMap ne retiennent pas les objets WebGL.
export function installResourceProbe() {
  const resources = new WeakMap()
  const live = {}
  for (const Type of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!Type) continue
    for (const kind of ['Buffer', 'Texture', 'Program', 'Shader', 'Framebuffer', 'Renderbuffer', 'VertexArray']) {
      const create = Type.prototype['create' + kind], remove = Type.prototype['delete' + kind]
      if (!create || !remove) continue
      live[kind] ??= 0
      Type.prototype['create' + kind] = function (...args) {
        const object = create.apply(this, args)
        if (object && !resources.has(object)) { resources.set(object, { kind, deleted: false }); live[kind]++ }
        return object
      }
      Type.prototype['delete' + kind] = function (object) {
        const entry = object && resources.get(object)
        if (entry && !entry.deleted) { entry.deleted = true; live[entry.kind]-- }
        return remove.call(this, object)
      }
    }
  }
  window.__resources = { snapshot: () => ({ ...live }) }
}
