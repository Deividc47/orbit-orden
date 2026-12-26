import {session} from '../src/profile.mjs'
import {lookup} from '../src/lookup.mjs'

// These public examples illustrate MCP visibility rules. The native server authenticates separately.
export function findOrder(rows,company,alias,code){
  const actor=session([company,alias])
  const read=key=>{
    const row=rows.find(([number])=>number===key)
    if (!row) return null
    const [codigo,owner,estado,proximaFecha]=row
    return {company,codigo,assigned:company+'-'+owner,estado,proximaFecha}
  }
  return lookup(actor,read)({codigo:code.toUpperCase().trim()})
}
