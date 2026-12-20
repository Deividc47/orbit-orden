const installs = new Map([
  ['norte', ['orden']],
  ['sur', ['repuesto', 'garantia', 'seguimiento', 'orden']],
  ['este', ['pliego']],
])
const ids = new Set(['pliego', 'garantia', 'repuesto', 'seguimiento', 'orden'])
const users = new Map([
  ['coordinacion', ['u1', 'all']],
  ['tecnico', ['u2', 'own']],
  ['ventas', ['u3', 'none']],
])
export function profile(p) {
  if (
    !p ||
    Object.keys(p).sort().join() !== 'company,modules,schema' ||
    p.schema !== 1 ||
    !installs.has(p.company) ||
    !Array.isArray(p.modules) ||
    new Set(p.modules).size !== p.modules.length ||
    p.modules.some((x) => !ids.has(x))
  )
    throw Error('Perfil inválido')
  return Object.freeze({ company: p.company, enabled: p.modules.includes('orden') })
}
export function session(args) {
  const [company, alias] = args
  const p = profile({ schema: 1, company, modules: installs.get(company) })
  if (args.length !== 2 || !p.enabled || !users.has(alias)) throw Error('Acceso inválido')
  const [suffix, role] = users.get(alias)
  return Object.freeze({ company, id: company + '-' + suffix, role })
}
