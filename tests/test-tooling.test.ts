import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { expect, it } from 'vitest'

it('conserve le formatage HTML utilisé par les tests Vue', () => {
  const component = defineComponent({ render: () => h('div', [h('div', 'test')]) })
  const wrapper = mount(component)
  expect(wrapper.html()).toBe('<div>\n  <div>test</div>\n</div>')
})

it('résout les fichiers HTML imbriqués et leur indentation EditorConfig avec les dépendances corrigées', () => {
  mkdirSync('.tmp', { recursive: true })
  const directory = mkdtempSync(resolve('.tmp/formatter-compatibility-'))
  mkdirSync(join(directory, 'nested'))
  writeFileSync(join(directory, '.editorconfig'), 'root = true\n\n[*.html]\nindent_style = space\nindent_size = 3\nend_of_line = lf\n')
  const source = '<div><div>test</div></div>'
  for (const name of ['first.html', 'second.html', 'untouched.txt']) writeFileSync(join(directory, 'nested', name), source)

  // La CLI exerce réellement glob et EditorConfig ; aucun glob n'est développé par le shell.
  execFileSync(process.execPath, [resolve('node_modules/js-beautify/js/bin/html-beautify.js'), '--editorconfig', '--replace', '--quiet', '--file', 'nested/*.html'], {
    cwd: directory, encoding: 'utf8', windowsHide: true, timeout: 10000,
  })
  for (const name of ['first.html', 'second.html']) {
    expect(readFileSync(join(directory, 'nested', name), 'utf8')).toContain('\n   <div>test</div>\n')
  }
  expect(readFileSync(join(directory, 'nested', 'untouched.txt'), 'utf8')).toBe(source)
})
