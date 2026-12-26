import {findOrder} from './web/logic.mjs'
export async function mount(root,{t,lang,esc,save}){
  const company={norte:t('Norte','North'),sur:t('Sur','South')}
  const roles={tecnico:t('Técnico asignado','Assigned technician'),coordinacion:t('Coordinación','Dispatch'),ventas:t('Ventas','Sales')}
  const options=items=>Object.entries(items).map(([v,n])=>`<option value="${v}">${n}</option>`).join('')
  root.innerHTML=`<div class="grid"><form class="panel stack">
    <h2>${t('Buscar orden','Find order')}</h2>
    <label>${t('Empresa de prueba','Sample company')}<select name="company">${options(company)}</select></label>
    <label>${t('Simular acceso como','Simulate access as')}<select name="role">${options(roles)}</select></label>
    <label>${t('Número de orden','Order number')}<input required name="code" maxlength="16" value="OT-0042" autocapitalize="characters"></label>
    <div class="chips">${['OT-0042','OT-0043','OT-0101','OT-9999'].map(n=>`<button type="button">${n}</button>`).join('')}</div>
    <button class="primary" data-test="run">${t('Consultar orden','Look up order')} →</button></form>
    <div class="stack"><section class="panel stack" aria-live="polite" data-test="result"></section>
    <section class="panel stack"><h3>${t('Prueba los permisos','Try different roles')}</h3>
    <p>${t('Consulta OT-0043 como técnico y luego como coordinador. Compara OT-0042 en Norte y Sur.', 'Look up OT-0043 as a technician and then as a dispatcher. Compare OT-0042 in North and South.')}</p>
    <small>${t('Los datos son ficticios y públicos. La consulta MCP con permisos reales se ejecuta por separado en local.', 'These fictional records are public. Run the separate local MCP server for actual access controls.')}</small></section></div></div>`
  const form=root.querySelector('form'),result=root.querySelector('[data-test=result]')
  const rows={}
  form.inert=true
  form.onsubmit=e=>e.preventDefault()
  form.querySelector('[data-test=run]').disabled=true
  result.textContent=t('Cargando órdenes…','Loading orders…')
  try{
    await Promise.all(Object.keys(company).map(async key=>{
      const response=await fetch('./data/'+key+'.json')
      if(!response.ok)throw Error('offline')
      rows[key]=await response.json()
    }))
  }catch{
    result.innerHTML=`<p role="alert">${t('No se pudieron cargar las órdenes.','Could not load the orders.')}</p><button>${t('Reintentar','Retry')}</button>`
    result.querySelector('button').onclick=()=>mount(root,{t,lang,esc,save})
    return
  }
  form.inert=false
  form.querySelector('[data-test=run]').disabled=false
  const run=()=>{
    const {company:key,role,code}=Object.fromEntries(new FormData(form))
    const answer=findOrder(rows[key],key,role,code)
    if(answer.error){
      const invalid=answer.error.startsWith('Código')
      result.innerHTML=`<h2>${t('Consulta','Lookup')}</h2><p class="warning">${invalid?t('Usa el formato OT-0000.','Use the format OT-0000.'):t('Orden no disponible. Comprueba tu acceso y el número de orden.','Order unavailable. Check your access and order number.')}</p>`
      return
    }
    const status={programada:t('Programada','Scheduled'),pendiente:t('Pendiente','Pending'),cerrada:t('Cerrada','Closed')}[answer.estado]
    const date=answer.proximaFecha?new Date(answer.proximaFecha+'T12:00Z').toLocaleDateString(lang==='es'?'es-DO':'en-US',{dateStyle:'long',timeZone:'America/Santo_Domingo'}):t('Sin fecha programada','No visit scheduled')
    const number=esc(code.trim().toUpperCase())
    result.innerHTML=`<div class="row"><h2>${number}</h2><span class="badge">${company[key]}</span></div>
      <p class="muted">${roles[role]}</p><div class="metric">${status}</div><div class="success"><small>${t('Próxima visita','Next visit')}</small><h3>${date}</h3></div>
      <button class="secondary" data-test="save">${t('Añadir al expediente','Add to case')}</button>`
    result.querySelector('button').onclick=()=>save([company[key],number,status,date].join(' · '))
  }
  form.onsubmit=e=>{e.preventDefault();run()}
  form.oninput=()=>result.textContent=t('Consulta para actualizar el resultado.','Run the lookup to update the result.')
  form.onchange=e=>{if(e.target.tagName==='SELECT')run()}
  form.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{form.elements.code.value=b.textContent;run()})
  run()
}
