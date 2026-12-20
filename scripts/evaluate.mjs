import { open } from '../src/query.mjs'
import { connect } from './client.mjs'
import { grade } from '../src/gate.mjs'
import { reserve } from './reserve.mjs'

export async function evaluate(start = open) {
  const { cases, key } = reserve()
  const rows = { direct: [], mcp: [] },
    startup = { direct: [], mcp: [] }
  for (const method of ['direct', 'mcp']) {
    for (const company of ['norte', 'sur']) {
      for (const user of ['coordinacion', 'tecnico', 'ventas']) {
        const args = [company, user]
        const before = performance.now()
        const session = method === 'direct' ? { ask: start(args) } : await connect(args)
        startup[method].push(performance.now() - before)
        try {
          for (const c of cases.filter((c) => c.company === company && c.user === user)) {
            const input = { codigo: c.codigo }
            const begin = performance.now()
            const result = await session.ask(input)
            rows[method].push({ id: c.id, ms: performance.now() - begin, result })
          }
        } finally {
          await session.close?.()
        }
      }
    }
  }
  const report = grade(rows, key)
  if (report.code !== 2) for (const m of ['direct', 'mcp']) report[m].startup = startup[m]
  return report
}
