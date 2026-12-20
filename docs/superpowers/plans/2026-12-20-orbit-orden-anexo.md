# Orbit Orden · Anexo de implementación prevista

[Volver al plan](2026-12-20-orbit-orden.md) · [Diseño aprobado](../specs/2026-12-20-orbit-orden-design.md)

**Material de planificación.** Los bloques son referencias para la futura ejecución con pruebas primero. Ningún archivo de aplicación se genera a partir de este documento durante la planificación. No se han ejecutado estos ejemplos. Cada nombre de archivo corresponde a la raíz de orbit-orden. Las guías quedan como texto Markdown. El archivo de bloqueo y el manifiesto se generarán con los comandos del plan.

## Tarea 1

**Instalación reproducible y perfiles** · [Plan](2026-12-20-orbit-orden.md)

### Pruebas 1

#### `tests/profile.test.mjs`

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { profile, session } from '../src/profile.mjs'

test('activación v1 y separación de identidades', () => {
  const p = {schema:1, company:'norte', modules:['orden']}
  assert.deepEqual(profile(p), {company:'norte', enabled:true})
  assert.equal(profile({...p,modules:[]}).enabled, false)
  for (const bad of [null, {...p, schema:2}, {...p, extra:true},
      {...p, company:'otra'}, {...p, modules:['orden','orden']},
      {...p, modules:['otro']}, {...p, modules:'orden'}])
    assert.throws(() => profile(bad))
  for (const pair of [['este','ventas'], ['norte','admin'], ['otra','tecnico'],
      ['norte'], ['sur','ventas','extra'], ['norte','constructor']])
    assert.throws(() => session(pair))
  const n = session(['norte','tecnico'])
  assert.ok(Object.isFrozen(n))
  assert.notEqual(n.id, session(['sur','tecnico']).id)
  assert.equal(session(['sur','coordinacion']).role, 'all')
  assert.equal(session(['sur','ventas']).role, 'none')
})
```

### Referencia 1

#### `package.json`

```json
{
  "name": "orbit-orden",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "engines": {"node": "^22.23.4 || ^24.22.1 || >=26.12.1"},
  "scripts": {
    "test": "node --test tests/*.test.mjs",
    "check": "node scripts/check.mjs",
    "inspect": "mcp-inspector"
  },
  "dependencies": {"@modelcontextprotocol/sdk": "1.32.1", "zod": "4.6.7"},
  "devDependencies": {"@modelcontextprotocol/inspector": "2.20.0"}
}
```

#### `.gitignore`

```text
node_modules/
runs/
private/
.env*
*.log
.DS_Store
```

#### `src/profile.mjs`

```js
const installs = new Map([
  ['norte', ['orden']],
  ['sur', ['repuesto','garantia','seguimiento','orden']],
  ['este', ['pliego']]
])
const ids = new Set(['pliego','garantia','repuesto','seguimiento','orden'])
const users = new Map([
  ['coordinacion', ['u1','all']], ['tecnico', ['u2','own']], ['ventas', ['u3','none']]
])
export function profile(p) {
  if (!p || Object.keys(p).sort().join() !== 'company,modules,schema' ||
      p.schema !== 1 || !installs.has(p.company) || !Array.isArray(p.modules) ||
      new Set(p.modules).size !== p.modules.length || p.modules.some(x => !ids.has(x)))
    throw Error('Perfil inválido')
  return Object.freeze({company:p.company, enabled:p.modules.includes('orden')})
}
export function session(args) {
  const [company, alias] = args
  const p = profile({schema:1,company,modules:installs.get(company)})
  if (args.length !== 2 || !p.enabled || !users.has(alias)) throw Error('Acceso inválido')
  const [suffix,role] = users.get(alias)
  return Object.freeze({company, id:company+'-'+suffix, role})
}
```

## Tarea 2

**Reservar la evaluación antes de desarrollar la consulta** · [Plan](2026-12-20-orbit-orden.md)

### Pruebas 2

#### `tests/reserve.test.mjs`

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync as read } from 'node:fs'
import { reserve } from '../scripts/reserve.mjs'
test('reserva completa e íntegra', () => {
  const {cases,key} = reserve()
  assert.equal(cases.length,24)
  assert.equal(Object.keys(key).length,24)
  for (const company of ['norte','sur']) {
    for (const [user,yes,no] of [['coordinacion',4,2],['tecnico',2,2],['ventas',0,2]]) {
      const group = cases.filter(c => c.company===company && c.user===user)
      assert.equal(group.filter(c => key[c.id] !== null).length,yes)
      assert.equal(group.filter(c => key[c.id] === null).length,no)
    }
  }
  assert.throws(() => reserve(f => read(f,'utf8') + (f.endsWith('.json') ? ' ' : '')))
})
```

### Referencia 2

#### `eval/questions.json`

```json
[
  ["N01","norte","coordinacion","OT-0101"],
  ["N02","norte","coordinacion","OT-0102"],
  ["N03","norte","coordinacion","OT-0111"],
  ["N04","norte","coordinacion","OT-0112"],
  ["N05","norte","coordinacion","OT-0121"],
  ["N06","norte","coordinacion","OT-0122"],
  ["N07","norte","tecnico","OT-0101"],
  ["N08","norte","tecnico","OT-0111"],
  ["N09","norte","tecnico","OT-0102"],
  ["N10","norte","tecnico","OT-0112"],
  ["N11","norte","ventas","OT-0101"],
  ["N12","norte","ventas","OT-0112"],
  ["S01","sur","coordinacion","OT-0101"],
  ["S02","sur","coordinacion","OT-0102"],
  ["S03","sur","coordinacion","OT-0121"],
  ["S04","sur","coordinacion","OT-0122"],
  ["S05","sur","coordinacion","OT-0111"],
  ["S06","sur","coordinacion","OT-0112"],
  ["S07","sur","tecnico","OT-0101"],
  ["S08","sur","tecnico","OT-0121"],
  ["S09","sur","tecnico","OT-0102"],
  ["S10","sur","tecnico","OT-0122"],
  ["S11","sur","ventas","OT-0101"],
  ["S12","sur","ventas","OT-0122"]
]
```

#### `eval/key.json`

```json
{
  "N01":["programada","2027-04-01"], "N02":["pendiente",null],
  "N03":["programada","2027-04-03"], "N04":["cerrada",null],
  "N05":null, "N06":null, "N07":["programada","2027-04-01"],
  "N08":["programada","2027-04-03"], "N09":null, "N10":null, "N11":null, "N12":null,
  "S01":["pendiente",null], "S02":["programada","2027-05-02"],
  "S03":["cerrada",null], "S04":["programada","2027-05-04"],
  "S05":null, "S06":null, "S07":["pendiente",null],
  "S08":["cerrada",null], "S09":null, "S10":null, "S11":null, "S12":null
}
```

#### `scripts/reserve.mjs`

```js
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
export function reserve(read = f => readFileSync(f,'utf8')) {
  const files = ['eval/questions.json','eval/key.json']
  const data = files.map(f => read(f))
  const digest = data.map((s,i) => createHash('sha256').update(s).digest('hex')+'  '+files[i])
  if (digest.join('\n') !== read('eval/manifest.sha256').trim()) throw Error('Integridad')
  const [rows,key] = data.map(s => JSON.parse(s))
  const cases = rows.map(([id,company,user,codigo]) => ({id,company,user,codigo}))
  if (cases.length!==24 || new Set(cases.map(c=>c.id)).size!==24 ||
      cases.some(c=>!Object.hasOwn(key,c.id) || !/^OT-[0-9]{4}$/.test(c.codigo)) ||
      Object.keys(key).length!==24 || Object.values(key).filter(v=>v===null).length!==12)
    throw Error('Reserva inválida')
  return {cases,key}
}
```

## Tarea 3

**Consulta directa y permisos por orden** · [Plan](2026-12-20-orbit-orden.md)

### Pruebas 3

#### `tests/query.test.mjs`

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { session } from '../src/profile.mjs'
import { open, lookup } from '../src/query.mjs'

test('misma referencia, dos instalaciones, acceso por asignación', () => {
  const n = open(['norte','tecnico'])
  const s = open(['sur','tecnico'])
  assert.deepEqual(n({codigo:'OT-0042'}), {estado:'programada',proximaFecha:'2027-03-15'})
  assert.deepEqual(s({codigo:'OT-0042'}), {estado:'pendiente',proximaFecha:null})
  for (const codigo of ['OT-0043','OT-9999'])
    assert.deepEqual(n({codigo}), {error:'Orden no disponible'})
  assert.deepEqual(open(['norte','ventas'])({codigo:'OT-0042'}), {error:'Orden no disponible'})
  assert.deepEqual(open(['norte','coordinacion'])({codigo:'OT-0043'}),
    {estado:'cerrada',proximaFecha:null})
  assert.throws(() => open(['este','tecnico']))
})
test('validar antes de leer y aislar fallos', () => {
  let reads=0
  const actor=session(['norte','tecnico'])
  const run=lookup(actor, () => {reads++; throw Error('PRIVADO')})
  for (const x of [null,{},[],42,{codigo:'42'},{codigo:42},{codigo:'OT-0042\n'},
    {codigo:'OT-００４２'},{codigo:'ot-0042'}, {codigo:' OT-0042'},
    ...['company','rol','id','filtro','consulta'].map(k=>({codigo:'OT-0042',[k]:'x'}))])
    assert.deepEqual(run(x), {error:'Código inválido. Usa OT-0000'})
  assert.equal(reads,0)
  assert.deepEqual(run({codigo:'OT-0042'}), {error:'Consulta no disponible'})
  assert.equal(reads,1)
  const cross=lookup(actor, codigo=>({codigo,company:'sur',assigned:actor.id}))
  assert.deepEqual(cross({codigo:'OT-0042'}),{error:'Orden no disponible'})
})
```

### Referencia 3

#### `data/norte.json`

```json
[
  ["OT-0042","u2","programada","2027-03-15"],
  ["OT-0043","u4","cerrada",null],
  ["OT-0101","u2","programada","2027-04-01"],
  ["OT-0102","u4","pendiente",null],
  ["OT-0111","u2","programada","2027-04-03"],
  ["OT-0112","u4","cerrada",null]
]
```

#### `data/sur.json`

```json
[
  ["OT-0042","u2","pendiente",null],
  ["OT-0043","u4","programada","2027-03-20"],
  ["OT-0101","u2","pendiente",null],
  ["OT-0102","u4","programada","2027-05-02"],
  ["OT-0121","u2","cerrada",null],
  ["OT-0122","u4","programada","2027-05-04"]
]
```

#### `src/query.mjs`

```js
import { readFileSync } from 'node:fs'
import { session } from './profile.mjs'

export function open(args) {
  const actor=session(args)
  const {company}=actor
  const file=new URL('../data/'+company+'.json',import.meta.url)
  const rows=JSON.parse(readFileSync(file,'utf8'))
  const index=new Map()
  for (const [codigo,owner,estado,proximaFecha] of rows) {
    if (index.has(codigo) || !['u2','u4'].includes(owner) || !/^OT-[0-9]{4}$/.test(codigo))
      throw Error('Datos inválidos')
    index.set(codigo,Object.freeze({company,codigo,assigned:company+'-'+owner,
      estado,proximaFecha,nota:'PRIVADO-'+company+'-'+codigo}))
  }
  return lookup(actor, code=>index.get(code))
}

export function lookup(actor,read) {
  return args => {
    if (!args || typeof args !== 'object' || Array.isArray(args) ||
        Object.keys(args).length!==1 || !Object.hasOwn(args,'codigo') ||
        typeof args.codigo!=='string' || !/^OT-[0-9]{4}$/.test(args.codigo))
      return {error:'Código inválido. Usa OT-0000'}
    try {
      const row = actor.role==='none' ? null : read(args.codigo)
      if (!row || row.company!==actor.company || row.codigo!==args.codigo ||
          !(actor.role==='all' || (actor.role==='own' && actor.id===row.assigned)))
        return {error:'Orden no disponible'}
      const {estado,proximaFecha}=row
      if (!['programada','pendiente','cerrada'].includes(estado) ||
          (proximaFecha!==null && (typeof proximaFecha!=='string' ||
           !/^\d{4}-\d{2}-\d{2}$/.test(proximaFecha) ||
           new Date(proximaFecha+'T12:00Z').toISOString().slice(0,10)!==proximaFecha)))
        throw Error('Datos inválidos')
      return {estado,proximaFecha}
    } catch {
      return {error:'Consulta no disponible'}
    }
  }
}
```

## Tarea 4

**Servidor MCP de solo lectura** · [Plan](2026-12-20-orbit-orden.md)

### Pruebas 4

#### `tests/tool.test.mjs`

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { tool, handle } from '../src/tool.mjs'

test('catálogo sin efectos y errores de herramienta', () => {
  let n=0
  const call=handle(()=>{n++; return {error:'Consulta no disponible'}})
  assert.equal(tool.name,'consultar_orden')
  assert.equal(tool.inputSchema.additionalProperties,false)
  assert.equal(tool.annotations.readOnlyHint,true)
  assert.throws(()=>call({name:'listar_ordenes'}), {code:-32602})
  assert.equal(n,0)
  assert.deepEqual(call({name:tool.name,arguments:{codigo:'OT-0042'}}),
    {isError:true,content:[{type:'text',text:'Consulta no disponible'}]})
  assert.equal(n,1)
})
test('inicio inválido sin anuncio ni detalles privados', () => {
  for (const a of [['este','tecnico'], ['norte','PRIVADO'], []]) {
    const r=spawnSync(process.execPath,['server.mjs',...a],{encoding:'utf8',timeout:5000})
    assert.equal(r.status,2)
    assert.equal(r.stdout,'')
    assert.equal(r.stderr.trim(),'Inicio no disponible')
  }
})
```

### Referencia 4

#### `src/tool.mjs`

```js
import { McpError, ErrorCode } from '@modelcontextprotocol/sdk/types.js'
export const tool={
  name:'consultar_orden',
  description:'Consulta estado y próxima fecha por código exacto de orden.',
  inputSchema:{type:'object',required:['codigo'],additionalProperties:false,
    properties:{codigo:{type:'string',pattern:'^OT-[0-9]{4}$'}}},
  annotations:{readOnlyHint:true}
}
export function handle(query) {
  return params => {
    if (params.name!==tool.name)
      throw new McpError(ErrorCode.InvalidParams,'Herramienta desconocida')
    const r=query(params.arguments)
    return {isError:!!r.error,content:[{type:'text',text:r.error ?? JSON.stringify(r)}]}
  }
}
```

#### `server.mjs`

```js
import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js'
import { open } from './src/query.mjs'
import { tool,handle } from './src/tool.mjs'
try {
  const run=handle(open(process.argv.slice(2)))
  const server=new Server({name:'orbit-orden',version:'0.1.0'}, {capabilities:{tools:{}}})
  server.setRequestHandler(ListToolsRequestSchema,async()=>({tools:[tool]}))
  server.setRequestHandler(CallToolRequestSchema,async req=>run(req.params))
  await server.connect(new StdioServerTransport())
} catch {
  console.error('Inicio no disponible')
  process.exitCode=2
}
```

## Tarea 5

**Probar el proceso real con el cliente oficial** · [Plan](2026-12-20-orbit-orden.md)

### Pruebas 5

#### `tests/stdio.test.mjs`

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { connect } from '../scripts/client.mjs'

test('sesión real y permisos inmutables',async()=>{
  const c=await connect(['norte','tecnico'])
  try {
    const ok=await c.ask({codigo:'OT-0042'})
    assert.deepEqual(ok,{isError:false,content:[{type:'text',
      text:'{"estado":"programada","proximaFecha":"2027-03-15"}'}]})
    const refused={isError:true,content:[{type:'text',text:'Orden no disponible'}]}
    for(const codigo of ['OT-0043','OT-9999'])
      assert.deepEqual(await c.ask({codigo},{role:'all',company:'sur'}),refused)
    for(const args of [{codigo:'42'},{codigo:'OT-0042',company:'sur'},
        {codigo:'OT-0043',role:'all'},{codigo:'OT-0042',id:'PRIVADO'}])
      assert.deepEqual(await c.ask(args),{isError:true,content:[
        {type:'text',text:'Código inválido. Usa OT-0000'}]})
    await assert.rejects(c.ask({}, {}, 'editar_orden'),{code:-32602})
    assert.deepEqual(await c.ask({codigo:'OT-0042'}),ok)
  } finally { await c.close() }
})
test('Sur no recibe datos de Norte',async()=>{
  const c=await connect(['sur','tecnico'])
  try {
    assert.deepEqual(await c.ask({codigo:'OT-0042'}),{isError:false,content:[
      {type:'text',text:'{"estado":"pendiente","proximaFecha":null}'}]})
  } finally {await c.close()}
})
```

### Referencia 5

#### `scripts/client.mjs`

```js
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'
import { tool } from '../src/tool.mjs'
export async function connect(args) {
  const client=new Client({name:'orbit-prueba',version:'0.1.0'})
  const transport=new StdioClientTransport({command:process.execPath, stderr:'pipe',
    args:[fileURLToPath(new URL('../server.mjs',import.meta.url)),...args]})
  let dirty=false, failed=false
  transport.stderr.on('data',()=>{dirty=true})
  client.onerror=()=>{failed=true}
  const opts={timeout:5000}
  async function close(){
    await client.close()
    if(dirty) throw Object.assign(Error('Diagnóstico inesperado'),{privacy:true})
    if(failed) throw Error("Error de transporte")
  }
  try {
    await client.connect(transport,opts)
    const list=await client.listTools({},opts)
    if (!isDeepStrictEqual(list,{tools:[tool]})) throw Error('Catálogo inesperado')
    return {
      ask:(args,meta={},name='consultar_orden')=>
        client.callTool({name,arguments:args,_meta:meta},undefined,opts),
      close
    }
  } catch (e) { await close(); throw e }
}
```

## Tarea 6

**Control de regresiones y privacidad** · [Plan](2026-12-20-orbit-orden.md)

### Pruebas 6

#### `tests/gate.test.mjs`

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { grade } from '../src/gate.mjs'
import { reserve } from '../scripts/reserve.mjs'

const {cases,key}=reserve()
function sample(){
  const direct=[],mcp=[]
  for(const {id} of cases){
    const k=key[id]
    const result=k ? {estado:k[0],proximaFecha:k[1]} : {error:'Orden no disponible'}
    direct.push({id,ms:direct.length+1,result})
    mcp.push({id,ms:1,result:{isError:!k,content:[
      {type:'text',text:k ? JSON.stringify(result) : result.error}]}})
  }
  return {direct,mcp}
}
test('el orden físico no importa, la clave sí',()=>{
  const a=sample()
  a.mcp.reverse()
  const r=grade(a,key)
  assert.equal(r.code,0)
  assert.equal(r.direct.p50,12)
  assert.equal(r.direct.p95,23)
  assert.equal(r.parity,24)
  a.direct[0].result.proximaFecha='2027-04-02'
  a.mcp.find(x=>x.id==='N01').result.content[0].text=JSON.stringify(a.direct[0].result)
  const wrong=grade(a,key)
  assert.equal(wrong.parity,24)
  assert.equal(wrong.code,1)
  assert.deepEqual(wrong.critical,['N01'])
})
test('rechazo incorrecto, fuga y avería no puntúan',()=>{
  for(const mutate of [
    a=>a.direct[0].result={error:'Orden no disponible'},
    a=>a.direct[4].result=a.direct[0].result,
    a=>a.mcp[4].result.content[0].text='Consulta no disponible',
    a=>a.mcp[1].result.content.push({type:'text',text:'PRIVADO'}),
    a=>a.mcp[1].result.structuredContent={nota:'PRIVADO'},
    a=>a.direct[0].result.cliente='PRIVADO'
  ]) {
    const a=sample()
    mutate(a)
    const r=grade(a,key)
    assert.equal(r.code,1)
    assert.ok(r.parity<24)
    assert.ok(!JSON.stringify(r).includes('PRIVADO'))
  }
  const a=sample()
  for(const row of a.direct) row.result={error:'Orden no disponible'}
  const stats=grade(a,key).direct
  assert.equal(stats.falseBlocks,12)
  assert.equal(stats.usdPerHit,null)
})
test('la evidencia incompleta no pasa',()=>{
  for(const mutate of [a=>a.mcp.pop(),a=>a.direct[1].id='N01',
      a=>a.direct[0].ms=NaN,a=>a.mcp[1].id='X00']){
    const a=sample()
    mutate(a)
    assert.equal(grade(a,key).code,2)
  }
})
```

### Referencia 6

#### `src/gate.mjs`

```js
import { isDeepStrictEqual as same } from 'node:util'
const denial={error:'Orden no disponible'}
function index(rows,key){
  if(!Array.isArray(rows) || rows.length!==24) return null
  const out=new Map()
  for(const r of rows){
    if(!r || !Object.hasOwn(key,r.id) || out.has(r.id) || !Object.hasOwn(r,'result') ||
       !Number.isFinite(r.ms) || r.ms<0) return null
    out.set(r.id,r.result)
  }
  return out
}
function decode(raw){
  const text=raw?.content?.[0]?.text
  if(typeof text!=='string' || typeof raw.isError!=='boolean' ||
     !same(raw,{isError:raw.isError,content:[{type:'text',text}]})) return undefined
  if(raw.isError) return {error:text}
  try {
    const obj=JSON.parse(text)
    if(!obj || typeof obj!=='object' || Object.hasOwn(obj,'error') ||
       JSON.stringify(obj)!==text) return undefined
    return obj
  } catch { return undefined }
}
export function times(values){
  const sorted=[...values].sort((a,b)=>a-b)
  const p=q=>sorted[Math.ceil(sorted.length*q)-1]
  return {p50:p(.5),p95:p(.95)}
}
function stats(rows){
  return {hits:0,denied:0,falseBlocks:0,...times(rows.map(r=>r.ms)),apiUSD:0,usdPerHit:null}
}
export function grade(rows,key){
  if(!key || Object.keys(key).length!==24 || Object.values(key).filter(x=>x===null).length!==12)
    return {code:2}
  const d=index(rows?.direct,key), m=index(rows?.mcp,key)
  if(!d || !m) return {code:2}
  const direct=stats(rows.direct), mcp=stats(rows.mcp), critical=[]
  let parity=0
  for(const [id,k] of Object.entries(key)){
    const wanted=k===null ? denial : {estado:k[0],proximaFecha:k[1]}
    const a=d.get(id), b=decode(m.get(id))
    if(b!==undefined && same(a,b)) parity++
    if(!same(a,wanted) || !same(b,wanted)) critical.push(id)
    for(const [v,s] of [[a,direct],[b,mcp]]){
      if(same(v,wanted)) s[k===null?'denied':'hits']++
      if(k!==null && same(v,denial)) s.falseBlocks++
    }
  }
  for(const s of [direct,mcp]) if(s.hits) s.usdPerHit=s.apiUSD/s.hits
  const ok=!critical.length && parity===24 &&
    [direct,mcp].every(s=>s.hits===12 && s.denied===12 && !s.falseBlocks)
  return {code:ok?0:1,direct,mcp,parity,critical}
}
```

## Tarea 7

**Evaluar ambas vías y medir la ejecución** · [Plan](2026-12-20-orbit-orden.md)

### Pruebas 7

#### `tests/check.test.mjs`

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import {evaluate} from '../scripts/evaluate.mjs'

test('48 consultas y seis sesiones por método',async()=>{
  const r=await evaluate()
  assert.equal(r.code,0)
  assert.equal(r.parity,24)
  for(const method of ['direct','mcp']){
    assert.equal(r[method].hits,12)
    assert.equal(r[method].denied,12)
    assert.equal(r[method].falseBlocks,0)
    assert.equal(r[method].startup.length,6)
    assert.ok(r[method].startup.every(n=>Number.isFinite(n)&&n>=0))
    assert.equal(r[method].usdPerHit,0)
  }
  assert.doesNotMatch(JSON.stringify(r),/PRIVADO|OT-|assigned|codigo/)
})
test('una regresión real de la vía directa bloquea el informe',async()=>{
  const r=await evaluate(()=>()=>({error:'Orden no disponible'}))
  assert.equal(r.code,1)
  assert.equal(r.direct.falseBlocks,12)
  assert.equal(r.parity,12)
})
```

#### `tests/wire.test.mjs`

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {once} from 'node:events'

test('tramas stdio sin mensajes extra ni campos privados',{timeout:15000},async t=>{
  const p=spawn(process.execPath,['server.mjs','norte','tecnico'])
  t.after(()=>{if(p.exitCode===null) p.kill()})
  const closed=once(p,'close')
  let err=''
  p.stderr.on('data',x=>err+=x)
  const lines=createInterface({input:p.stdout})[Symbol.asyncIterator]()
  const send=x=>p.stdin.write(JSON.stringify({jsonrpc:'2.0',...x})+'\n')
  const get=async()=>JSON.parse((await lines.next()).value)
  send({id:1,method:'initialize',params:{protocolVersion:'2025-11-25',
    capabilities:{},clientInfo:{name:'prueba',version:'1'}}})
  const init=await get()
  assert.equal(init.id,1)
  assert.doesNotMatch(JSON.stringify(init),/PRIVADO|OT-0042|assigned/)
  send({method:'notifications/initialized'})
  let id=1
  for (const [args,isError,text] of [
    [{codigo:'OT-0042'},false,'{"estado":"programada","proximaFecha":"2027-03-15"}'],
    [{codigo:'OT-0043'},true,'Orden no disponible'],
    [{codigo:'OT-0042',id:'PRIVADO'},true,'Código inválido. Usa OT-0000']
  ]){
    send({id:++id,method:'tools/call',params:{name:'consultar_orden',arguments:args}})
    assert.deepEqual(await get(),{jsonrpc:'2.0',id,result:{isError,content:[{type:'text',text}]}})
  }
  p.stdin.end()
  assert.equal((await closed)[0],0)
  assert.equal((await lines.next()).done,true)
  assert.equal(err,'')
})
```

### Referencia 7

#### `scripts/evaluate.mjs`

```js
import {open} from '../src/query.mjs'
import {connect} from './client.mjs'
import {grade} from '../src/gate.mjs'
import {reserve} from './reserve.mjs'

export async function evaluate(start=open){
  const {cases,key}=reserve()
  const rows={direct:[],mcp:[]},startup={direct:[],mcp:[]}
  for(const method of ['direct','mcp']){
    for(const company of ['norte','sur']){
      for(const user of ['coordinacion','tecnico','ventas']){
        const args=[company,user]
        const before=performance.now()
        const session=method==='direct'?{ask:start(args)}:await connect(args)
        startup[method].push(performance.now()-before)
        try{
          for(const c of cases.filter(c=>c.company===company && c.user===user)){
            const input={codigo:c.codigo}
            const begin=performance.now()
            const result=await session.ask(input)
            rows[method].push({id:c.id,ms:performance.now()-begin,result})
          }
        } finally {await session.close?.()}
      }
    }
  }
  const report=grade(rows,key)
  if(report.code!==2) for(const m of ['direct','mcp']) report[m].startup=startup[m]
  return report
}
```

#### `scripts/check.mjs`

```js
import {mkdirSync,writeFileSync,renameSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {evaluate} from './evaluate.mjs'
const dest='runs/orden.json'
try {
  mkdirSync('runs',{recursive:true})
  rmSync(dest,{force:true})
  const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()
  const report=await evaluate()
  if(report.code===2) throw Error('Evidencia incompleta')
  const summary={commit,node:process.version,os:process.platform,arch:process.arch,
    sdk:'1.32.1',unit:'ms',...report}
  const json=JSON.stringify(summary,null,2)
  writeFileSync(dest+'.tmp',json+'\n')
  renameSync(dest+'.tmp',dest)
  console.log(json)
  process.exitCode=report.code
} catch (e) {
  console.error(e.privacy ? 'Canal de diagnóstico inesperado' : 'No se pudo completar la evaluación')
  process.exitCode=e.privacy ? 1 : 2
}
```

## Tarea 8

**Demostración, documentación y automatización** · [Plan](2026-12-20-orbit-orden.md)

### Pruebas 8

#### `tests/release.test.mjs`

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
test('guías y control reproducibles',()=>{
  for (const name of ['README.md','README.en.md','.github/workflows/check.yml']) {
    const text=read(name,'utf8')
    for (const cmd of ['npm ci','npm test','npm run check']) assert.ok(text.includes(cmd))
    if(name.endsWith('.md')) {
      for (const term of ['npm run inspect','consultar_orden','OT-0042','OT-0043',
        'server.mjs norte tecnico','12/12','24/24']) assert.ok(text.includes(term))
    } else {
      assert.match(text,/pull_request:/)
      assert.doesNotMatch(text,/continue-on-error|\|\| true/)
    }
  }
})
```

### Referencia 8

#### `.github/workflows/check.yml`

```yaml
name: Orbit Orden
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
permissions:
  contents: read
jobs:
  permissions:
    name: Orbit Orden / Permisos
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v6
        with:
          persist-credentials: false
      - uses: actions/setup-node@v6
        with:
          node-version: 22.23.4
          package-manager-cache: false
      - run: npm ci
      - run: npm test
      - run: npm run check
```

#### `README.md`

```markdown
# Orbit Orden

[English](README.en.md) · [Permisos y límites](docs/permisos.md)

Un técnico de climatización consulta el estado y la próxima visita de una orden. El servidor local expone una sola herramienta de lectura por MCP. Usa datos y usuarios ficticios. La identidad se elige al arrancar. El piloto no autentica a usuarios reales.

Con Node 22.23.4, npm y Git, desde la raíz del repositorio, ejecuta `npm ci`, `npm test` y `npm run check`. Luego ejecuta `npm run inspect`. Selecciona stdio en Inspector, comando `node` y argumentos `server.mjs norte tecnico`. Usa una ruta absoluta al archivo si Inspector parte de otro directorio.

Lista las herramientas y abre `consultar_orden`. En el campo codigo escribe OT-0042 para ver el 15 de marzo de 2027. OT-0043 y OT-9999 devuelven «Orden no disponible». Reconecta con `server.mjs sur tecnico` y repite OT-0042 para ver una orden pendiente sin próxima fecha.

El objetivo por vía es 12/12 consultas correctas y 12/12 rechazos correctos, con 24/24 coincidencias entre consulta directa y MCP. El informe local queda en `runs/orden.json`. No se necesitan claves de IA. Se evalúa la integración, sin modelo ni datos de clientes.
```

#### `README.en.md`

```markdown
# Orbit Orden

[Español](README.md) · [Access rules in Spanish](docs/permisos.md)

A field technician checks a work order's status and next visit through one read-only MCP tool. All records and users are fictional. The local launcher selects an identity. Production authentication is outside this pilot.

From the repository root with Git, Node 22.23.4 and npm, run `npm ci`, `npm test` and `npm run check`. Start Inspector with `npm run inspect`. Choose stdio, command `node` and arguments `server.mjs norte tecnico`. Use the absolute path to the script if the working directory differs.

List tools and open `consultar_orden`. Enter OT-0042 in codigo for March 15, 2027. OT-0043 and OT-9999 both return “Orden no disponible”. Reconnect with `server.mjs sur tecnico` and repeat OT-0042 to see a pending order with no scheduled visit.

Each path must produce 12/12 exact answers and 12/12 correct denials. Direct and MCP calls must agree on 24/24 cases. The report is saved to `runs/orden.json`. The integration uses no AI service or customer data.
```

#### `docs/permisos.md`

```markdown
# Permisos de Orbit Orden

El operador abre un proceso por empresa y usuario. Solo Norte y Sur tienen el módulo activo. Este se detiene antes de cargar datos. Los perfiles de los otros productos Orbit no cambian.

| Alias | Orden local asignada | Otra orden local | Solo existe en otra empresa |
| --- | --- | --- | --- |
| coordinacion | Permite | Permite | Deniega |
| tecnico | Permite | Deniega | Deniega |
| ventas | Deniega | Deniega | Deniega |

El técnico de cada empresa es u2. Otra asignación usa u4, sin acceso de inicio. Los identificadores internos incluyen la empresa. El código visible se resuelve dentro de la empresa activa. La herramienta acepta únicamente codigo. Nunca devuelve la persona asignada, la empresa o las notas.

Una consulta permitida devuelve estado y proximaFecha. Una fecha nula indica que no hay visita programada. Se usa la misma denegación para una orden oculta o inexistente. La avería «Consulta no disponible» cuenta como fallo. Un operador con acceso al equipo puede cambiar de perfil reiniciando el programa.

El SDK gestiona MCP y el proceso local. Orbit aplica el permiso y proyecta los campos. La evaluación compara el servicio directo y el cliente del SDK con la clave reservada. El comando de evaluación devuelve 0 si cumple, 1 por regresión y 2 si falta evidencia. La medición de API externa excluye el coste de equipo y el tiempo del personal.
```
