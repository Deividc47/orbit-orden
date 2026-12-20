import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync as read } from 'node:fs'
test('guías y control reproducibles', () => {
  for (const name of ['README.md', 'README.en.md', '.github/workflows/check.yml']) {
    const text = read(name, 'utf8')
    for (const cmd of ['npm ci', 'npm test', 'npm run check']) assert.ok(text.includes(cmd))
    if (name.endsWith('.md')) {
      for (const term of [
        'npm run inspect',
        'consultar_orden',
        'OT-0042',
        'OT-0043',
        'server.mjs norte tecnico',
        '12/12',
        '24/24',
      ])
        assert.ok(text.includes(term))
    } else {
      assert.match(text, /pull_request:/)
      assert.doesNotMatch(text, /continue-on-error|\|\| true/)
    }
  }
})
test('la demo inicia el cliente oficial y consulta la orden de Norte', () => {
  const pkg = JSON.parse(read('package.json', 'utf8'))
  assert.match(pkg.scripts.demo, /^mcp-inspector --cli node server\.mjs norte tecnico .*codigo=OT-0042$/)
  for (const name of ['README.md', 'README.en.md']) {
    const text = read(name, 'utf8')
    assert.ok(text.includes('npm run demo') && text.includes('docs/inspector.png'))
  }
})
