import { lookup } from './lookup.mjs'
export { lookup }
import { readFileSync } from 'node:fs'
import { session } from './profile.mjs'

export function open(args) {
  const actor = session(args)
  const { company } = actor
  const file = new URL('../data/' + company + '.json', import.meta.url)
  const rows = JSON.parse(readFileSync(file, 'utf8'))
  const index = new Map()
  for (const [codigo, owner, estado, proximaFecha] of rows) {
    if (index.has(codigo) || !['u2', 'u4'].includes(owner) || !/^OT-[0-9]{4}$/.test(codigo))
      throw Error('Datos inválidos')
    index.set(
      codigo,
      Object.freeze({
        company,
        codigo,
        assigned: company + '-' + owner,
        estado,
        proximaFecha,
        nota: 'PRIVADO-' + company + '-' + codigo,
      }),
    )
  }
  return lookup(actor, (code) => index.get(code))
}
