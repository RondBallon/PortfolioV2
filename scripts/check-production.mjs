import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { checkBundle } from './check-bundle.mjs'

// Compiler dans un dossier distinct : tester un sous-chemin Pages ne doit pas modifier dist/.
const base = '/RdBallon/'
const directory = '.tmp/production-dist'
function run(args, env = process.env) {
  const result = spawnSync(process.execPath, args, { stdio: 'inherit', env, windowsHide: true })
  if (result.error) throw result.error
  assert.equal(result.status, 0, 'Failed: ' + args.join(' '))
}
run(['node_modules/vite/bin/vite.js', 'build', '--base', base, '--outDir', directory])
const html = readFileSync(directory + '/index.html', 'utf8')
assert.ok(html.includes('src="' + base + 'assets/'), 'Production assets must use the Pages subpath')
checkBundle(directory)
const env = { ...process.env, BROWSER_PRODUCTION: '1', TEST_BASE: base, TEST_DIST: directory }
run(['scripts/check-m2.mjs'], env)
run(['scripts/check-firefox.mjs'], env)
