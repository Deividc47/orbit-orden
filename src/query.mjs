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

export function lookup(actor, read) {
  return (args) => {
    if (
      !args ||
      typeof args !== 'object' ||
      Array.isArray(args) ||
      Object.keys(args).length !== 1 ||
      !Object.hasOwn(args, 'codigo') ||
      typeof args.codigo !== 'string' ||
      !/^OT-[0-9]{4}$/.test(args.codigo)
    )
      return { error: 'Código inválido. Usa OT-0000' }
    try {
      const row = actor.role === 'none' ? null : read(args.codigo)
      if (
        !row ||
        row.company !== actor.company ||
        row.codigo !== args.codigo ||
        !(actor.role === 'all' || (actor.role === 'own' && actor.id === row.assigned))
      )
        return { error: 'Orden no disponible' }
      const { estado, proximaFecha } = row
      if (
        !['programada', 'pendiente', 'cerrada'].includes(estado) ||
        (proximaFecha !== null &&
          (typeof proximaFecha !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(proximaFecha) ||
            new Date(proximaFecha + 'T12:00Z').toISOString().slice(0, 10) !== proximaFecha))
      )
        throw Error('Datos inválidos')
      return { estado, proximaFecha }
    } catch {
      return { error: 'Consulta no disponible' }
    }
  }
}
