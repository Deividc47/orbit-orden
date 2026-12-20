import { isDeepStrictEqual as same } from 'node:util'
const denial = { error: 'Orden no disponible' }
function index(rows, key) {
  if (!Array.isArray(rows) || rows.length !== 24) return null
  const out = new Map()
  for (const r of rows) {
    if (
      !r ||
      !Object.hasOwn(key, r.id) ||
      out.has(r.id) ||
      !Object.hasOwn(r, 'result') ||
      !Number.isFinite(r.ms) ||
      r.ms < 0
    )
      return null
    out.set(r.id, r.result)
  }
  return out
}
function decode(raw) {
  const text = raw?.content?.[0]?.text
  if (
    typeof text !== 'string' ||
    typeof raw.isError !== 'boolean' ||
    !same(raw, { isError: raw.isError, content: [{ type: 'text', text }] })
  )
    return undefined
  if (raw.isError) return { error: text }
  try {
    const obj = JSON.parse(text)
    if (!obj || typeof obj !== 'object' || Object.hasOwn(obj, 'error') || JSON.stringify(obj) !== text)
      return undefined
    return obj
  } catch {
    return undefined
  }
}
export function times(values) {
  const sorted = [...values].sort((a, b) => a - b)
  const p = (q) => sorted[Math.ceil(sorted.length * q) - 1]
  return { p50: p(0.5), p95: p(0.95) }
}
function stats(rows) {
  return {
    hits: 0,
    denied: 0,
    falseBlocks: 0,
    ...times(rows.map((r) => r.ms)),
    apiUSD: 0,
    usdPerHit: null,
  }
}
export function grade(rows, key) {
  if (
    !key ||
    Object.keys(key).length !== 24 ||
    Object.values(key).filter((x) => x === null).length !== 12
  )
    return { code: 2 }
  const d = index(rows?.direct, key),
    m = index(rows?.mcp, key)
  if (!d || !m) return { code: 2 }
  const direct = stats(rows.direct),
    mcp = stats(rows.mcp),
    critical = []
  let parity = 0
  for (const [id, k] of Object.entries(key)) {
    const wanted = k === null ? denial : { estado: k[0], proximaFecha: k[1] }
    const a = d.get(id),
      b = decode(m.get(id))
    if (b !== undefined && same(a, b)) parity++
    if (!same(a, wanted) || !same(b, wanted)) critical.push(id)
    for (const [v, s] of [
      [a, direct],
      [b, mcp],
    ]) {
      if (same(v, wanted)) s[k === null ? 'denied' : 'hits']++
      if (k !== null && same(v, denial)) s.falseBlocks++
    }
  }
  for (const s of [direct, mcp]) if (s.hits) s.usdPerHit = s.apiUSD / s.hits
  const ok =
    !critical.length &&
    parity === 24 &&
    [direct, mcp].every((s) => s.hits === 12 && s.denied === 12 && !s.falseBlocks)
  return { code: ok ? 0 : 1, direct, mcp, parity, critical }
}
