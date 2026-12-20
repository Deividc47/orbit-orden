import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
export function reserve(read = (f) => readFileSync(f, 'utf8')) {
  const files = ['eval/questions.json', 'eval/key.json']
  const data = files.map((f) => read(f))
  const digest = data.map((s, i) => createHash('sha256').update(s).digest('hex') + '  ' + files[i])
  if (digest.join('\n') !== read('eval/manifest.sha256').trim()) throw Error('Integridad')
  const [rows, key] = data.map((s) => JSON.parse(s))
  const cases = rows.map(([id, company, user, codigo]) => ({ id, company, user, codigo }))
  if (
    cases.length !== 24 ||
    new Set(cases.map((c) => c.id)).size !== 24 ||
    cases.some((c) => !Object.hasOwn(key, c.id) || !/^OT-[0-9]{4}$/.test(c.codigo)) ||
    Object.keys(key).length !== 24 ||
    Object.values(key).filter((v) => v === null).length !== 12
  )
    throw Error('Reserva inválida')
  return { cases, key }
}
