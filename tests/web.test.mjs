import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { findOrder } from '../web/logic.mjs'
const data=['norte','sur'].map(c=>JSON.parse(readFileSync(new URL('../data/'+c+'.json',import.meta.url))))
test('company fixtures and simulated roles preserve the MCP read-only projection',()=>{
  const result=findOrder(data[0],'norte','tecnico','ot-0042')
  assert.deepEqual(result,{estado:'programada',proximaFecha:'2027-03-15'})
  assert.equal(findOrder(data[1],'sur','tecnico','OT-0042').estado,'pendiente')
  assert.deepEqual(findOrder(data[0],'norte','tecnico','OT-0043'),findOrder(data[0],'norte','tecnico','OT-9999'))
  assert.equal(findOrder(data[0],'norte','ventas','OT-0042').error,'Orden no disponible')
  assert.ok(findOrder(data[0],'norte','coordinacion','bad').error)
})
