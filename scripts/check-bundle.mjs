import assert from 'node:assert/strict'
import { readdirSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'

export function checkBundle(directory = 'dist') {
  const index = readFileSync(resolve(directory, 'index.html'), 'utf8')
  const entry = index.match(/src="[^"]*\/assets\/(index-[^"]+\.js)"/)?.[1]
  assert.ok(entry, 'Built HTML must reference its entry module')
  const assets = readdirSync(resolve(directory, 'assets')).filter(name => /\.(js|css)$/.test(name)).map(name => {
    const data = readFileSync(resolve(directory, 'assets', name))
    return { name, bytes: data.length, gzip: gzipSync(data).length }
  })
  const initial = assets.filter(asset => asset.name === entry || asset.name.endsWith('.css')).reduce((sum, asset) => sum + asset.gzip, 0)
  const total = assets.reduce((sum, asset) => sum + asset.gzip, 0)
  assert.ok(initial < 60 * 1024, 'Initial HTML interface budget: 60 KiB gzip')
  assert.ok(total < 400 * 1024, 'Entire JS/CSS budget: 400 KiB gzip')
  for (const asset of assets) assert.ok(asset.gzip < 320 * 1024, asset.name + ': chunk budget 320 KiB gzip')
  mkdirSync('.tmp', { recursive: true })
  writeFileSync('.tmp/bundle.json', JSON.stringify({ directory, initial, total, assets }, null, 2))
  console.log(`PASS bundle budgets: initial ${(initial / 1024).toFixed(1)} KiB, total ${(total / 1024).toFixed(1)} KiB gzip`)
}
if (process.argv[1]?.endsWith('check-bundle.mjs')) checkBundle(process.argv[2])
