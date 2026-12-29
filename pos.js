/* Agenda, POS e Inventario del Asistente Ópticas del Valle.
   Las notas, pagos, existencias, folios y SKU los calcula y guarda la base de datos (funciones odv_pos_* y odv_inv_*);
   aquí solo se muestran y se piden. */
window.odvPosInit=function(A){
"use strict";
const {$,esc,money,norm,ask,aviso,showTab,openExp,ymdOf,fmtDMY,telOf,cleanPhone,printDoc,prTable,sb,DB,refreshAll}=A;
const $$=(s,r=document)=>[...r.querySelectorAll(s)], el=id=>document.getElementById(id);
const r2=n=>Math.round((+n||0)*100+(n<0?-1e-6:1e-6))/100, $m=v=>money(r2(v)), hoy=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Mexico_City",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const uid=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
const hora=iso=>{ try{ return new Date(iso).toLocaleTimeString("es-MX",{timeZone:"America/Mexico_City",hour:"numeric",minute:"2-digit"}); }catch(e){ return ""; } };
const esAdmin=()=>A.rol()==="Administrador", vende=()=>["Administrador","Gerente","Recepción / Ventas"].includes(A.rol()), jefe=()=>["Administrador","Gerente"].includes(A.rol());
const FORMAS=["Efectivo","Tarjeta débito","Tarjeta crédito","Transferencia"], LISTAS={General:"Lista general",Convenios:"Precios para convenios",Premium:"Línea premium / marcas"}, CATS=["Armazón","Mica","Lente de contacto","Accesorio","Estuche","Servicio"];
let cfg={},inv={},notas=[],pruebas=[],citas=[],movs=[],caja={},cajaP={},listo=false;
const invL=()=>Object.entries(inv).map(([id,d])=>({id,...d}));
async function rpc(fn,p){
  const {data,error}=await sb.rpc(fn,p===undefined?undefined:{p});
  if(error){ const e=new Error(/fetch|network/i.test(error.message||"")?"No hay conexión. Vuelve a intentarlo: si ya se guardó, no se repetirá.":error.code==="PGRST202"?"Falta activar esta función en la base de datos.":(error.message||"No se pudo guardar.")); e.cod=error.message; throw e; }
  refreshAll(); return data;
}
/* Ventana propia, con formulario. Devuelve los datos o null */
function ventana(t,html,{ok="Guardar",no="Cancelar",al=null,valida=null,extra="",ancho=0}={}){
  return new Promise(res=>{ const d=document.createElement("dialog"); d.className="dlg pv"; if(ancho) d.style.width=`min(${ancho}px,calc(100vw - 32px))`;
    d.innerHTML=`<form method="dialog" novalidate><h2>${esc(t)}</h2><div class="body">${html}</div><p class="small pv-err" role="alert"></p><div class="acts">${extra}<button class="btn ghost" type="button" data-no>${esc(no)}</button>${ok?`<button class="btn" type="submit">${esc(ok)}</button>`:""}</div></form>`;
    document.body.append(d); const err=x=>{ d.querySelector(".pv-err").textContent=x||""; }; let fin=false;
    const cierra=v=>{ if(fin) return; fin=true; try{ d.close(); }catch(e){} d.remove(); res(v); };
    const datos=()=>Object.fromEntries($$("[name]",d).map(i=>[i.name,i.type==="checkbox"?i.checked:i.value.trim()]));
    d.querySelector("[data-no]").onclick=()=>cierra(null); d.oncancel=e=>{ e.preventDefault(); cierra(null); };
    d.querySelector("form").onsubmit=async e=>{ e.preventDefault(); const b=d.querySelector("[type=submit]"); if(!b||b.disabled) return; err(""); const v=datos();
      if(valida){ b.disabled=true; try{ const r=await valida(v); cierra(r===undefined?v:r); }catch(x){ err(x.message); b.disabled=false; } } else cierra(v); };
    if(al) al(d,cierra,datos,err); d.showModal(); });
}
const opt=(l,v)=>l.map(o=>{ const [k,t]=Array.isArray(o)?o:[o,o]; return `<option value="${esc(k)}"${k===v?" selected":""}>${esc(t)}</option>`; }).join("");
const buscaPac=(q,n=8)=>{ const t=norm(q); if(t.length<2) return []; return A.expList().filter(x=>norm([x.nombre,x.telefono,x.folio].filter(Boolean).join(" ")).includes(t)).slice(0,n); };
const subPac=x=>[x.folio,telOf(x),x.fechaNacimiento?"nac. "+fmtDMY(x.fechaNacimiento):""].filter(Boolean).join(" · ");
async function altaPaciente(nombre=""){
  const r=await ventana("Nuevo paciente",`<label>Nombre completo<input name="nombre" value="${esc(nombre)}" autocomplete="off"></label><label>Teléfono / WhatsApp<input name="telefono" type="tel" placeholder="10 dígitos" autocomplete="off"></label><label>Fecha de nacimiento<input name="fechaNacimiento" type="date"></label><p class="small muted">Recibe un folio AV. Si después llega el mismo paciente desde optivalle, la app te propondrá unirlos.</p>`,
    {ok:"Crear expediente",valida:async v=>{ const o=await rpc("odv_pos_paciente",v); return {...o,nombre:v.nombre,telefono:cleanPhone(v.telefono)||null}; }});
  if(!r) return null;
  if(r.existe) aviso("Ese paciente ya tenía expediente; se usará el que existe.");
  for(let i=0;i<20&&!A.expMap()[r.id];i++) await new Promise(k=>setTimeout(k,200));
  return A.expMap()[r.id]||{id:r.id,nombre:r.nombre,telefono:r.telefono};
}

/* ================= Agenda ================= */
const MIN=15, EST=["Próxima","Llegó","En consulta","Piso de ventas","Atendida","No acudió"], ESTC={"Próxima":"#2a78d6","Llegó":"#eda100","En consulta":"#6250d6","Piso de ventas":"#eb6834","Atendida":"#1f7a4d","No acudió":"#b3261e"};
let dia=hoy();
const dow=d=>new Date(d+"T12:00:00").getDay(), masDias=(d,n)=>{ const x=new Date(d+"T12:00:00"); x.setDate(x.getDate()+n); return ymdOf(x); };
const horario=d=>{ const w=dow(d); return w===0?null:w===6?[540,840]:[540,1080]; };
const hm=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0"), h12=t=>{ const [h,m]=t.split(":").map(Number); return `${h%12||12}:${String(m).padStart(2,"0")} ${h<12?"am":"pm"}`; };
const horas=d=>{ const h=horario(d)||[540,1080], o=[]; for(let m=h[0];m<h[1];m+=MIN) o.push(hm(m)); return o; };
const slot=c=>c.estado==="Cancelada"||!c.cons?null:`${c.fecha}|${c.hora}|${c.cons}`;
async function guardaCita(id,c){
  const d={...c,slot:slot(c),actualizado:new Date().toISOString(),por:A.quien()}; delete d.id;
  try{ await DB.collection("citas").doc(id).set(d); }catch(e){ throw new Error(e.code==="23505"?"Ese horario ya se ocupó. Elige otro.":"No se pudo guardar la cita. Revisa tu conexión."); }
  citas=citas.filter(x=>x.id!==id).concat([{id,...d}]); pintaAgenda();
}
const nid=()=>"c"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const camposHora=(c)=>`<div class="pv-2"><label>Fecha<input type="date" name="fecha" value="${esc(c.fecha)}"></label><label>Hora<select name="hora">${opt(horas(c.fecha).map(h=>[h,h12(h)]),c.hora)}</select></label></div><label>Lugar<select name="cons">${opt([["1","Consultorio 1"],["2","Consultorio 2"],["0","Citas para reasignar"]],String(c.cons??1))}</select></label>`;
const ligaHora=d=>{ const f=d.querySelector("[name=fecha]"),h=d.querySelector("[name=hora]"); f.onchange=()=>{ if(!f.value) return; const v=h.value; h.innerHTML=opt(horas(f.value).map(x=>[x,h12(x)]),v); }; };
const revisaHora=v=>{ if(!v.fecha) throw new Error("Elige la fecha."); if(v.cons!=="0"&&!horario(v.fecha)) throw new Error("Los domingos no hay consulta."); };
/* Selector de paciente dentro de una ventana */
function selPac(d,sel,alCambiar){ const q=d.querySelector("[data-pq]"),l=d.querySelector("[data-pl]"); let x=sel||null;
  const pinta=()=>{ if(x){ l.innerHTML=`<div class="pv-sel"><div><b>${esc(x.nombre)}</b><span class="small muted">${esc(subPac(x))}</span></div><button class="btn ghost sm" type="button">Cambiar</button></div>`; q.hidden=true; l.querySelector("button").onclick=()=>{ x=null; q.hidden=false; q.value=""; pinta(); q.focus(); alCambiar&&alCambiar(null); }; return; }
    const r=buscaPac(q.value); l.innerHTML=r.map((p,i)=>`<button type="button" class="pv-op" data-i="${i}"><b>${esc(p.nombre)}</b><span class="small muted">${esc(subPac(p))}</span></button>`).join("")+(norm(q.value).length>2?`<button type="button" class="pv-op nuevo" data-n>+ Crear expediente de «${esc(q.value.trim())}»</button>`:"");
    $$("[data-i]",l).forEach(b=>b.onclick=()=>{ x=r[+b.dataset.i]; pinta(); alCambiar&&alCambiar(x); }); const n=l.querySelector("[data-n]"); if(n) n.onclick=async()=>{ const p=await altaPaciente(q.value.trim()); if(p){ x=p; pinta(); alCambiar&&alCambiar(x); } }; };
  q.oninput=pinta; pinta(); return ()=>x; }
const PQ=`<div><span class="label">Paciente</span><input class="search" type="search" data-pq placeholder="Nombre, teléfono o folio" autocomplete="off" aria-label="Buscar paciente" style="width:100%"><div data-pl class="pv-l"></div></div>`;
async function nuevaCita(ini={},pac=null){
  if(!A.editaAgenda()) return;
  const c={fecha:dia,hora:"09:00",cons:1,...ini}; let get;
  await ventana("Nueva cita",`${PQ}${camposHora(c)}<label>Motivo<input name="motivo" value="Examen de la vista" maxlength="80"></label><label>Notas<input name="notas" maxlength="200"></label><button class="btn ghost sm" type="button" data-bl>Marcar comida o consultorio cerrado</button>`,
    {ok:"Agendar",al:(d,cierra)=>{ get=selPac(d,pac); ligaHora(d); d.querySelector("[data-bl]").onclick=()=>{ cierra(null); bloqueo(c); }; },
     valida:async v=>{ const x=get(); if(!x) throw new Error("Elige o crea al paciente."); revisaHora(v);
      await guardaCita(nid(),{fecha:v.fecha,hora:v.hora,cons:+v.cons,expId:x.id,nombre:x.nombre,telefono:telOf(x),motivo:v.motivo,notas:v.notas||null,estado:"Próxima",creado:new Date().toISOString(),creadoPor:A.quien()}); dia=v.fecha; pintaAgenda(); aviso(`Cita agendada: ${fmtDMY(v.fecha)}, ${h12(v.hora)}`); }});
}
async function bloqueo(c){
  const hs=horas(c.fecha);
  await ventana("Bloquear horario",`<label>Motivo<select name="motivo">${opt(["Horario de comida","Consultorio cerrado"])}</select></label><label>Consultorio<select name="cons">${opt([["1","Consultorio 1"],["2","Consultorio 2"]],String(c.cons||1))}</select></label><div class="pv-2"><label>Desde<select name="de">${opt(hs.map(h=>[h,h12(h)]),c.hora)}</select></label><label>Hasta<select name="a">${opt(hs.slice(1).concat([hm((horario(c.fecha)||[0,1080])[1])]).map(h=>[h,h12(h)]),hs[Math.min(hs.length-1,hs.indexOf(c.hora)+4)])}</select></label></div>`,
    {ok:"Bloquear",valida:async v=>{ const l=hs.filter(h=>h>=v.de&&h<v.a); if(!l.length) throw new Error("La hora final debe ser después de la inicial.");
      const oc=l.filter(h=>citas.some(x=>x.slot===`${c.fecha}|${h}|${v.cons}`)); if(oc.length) throw new Error(`Ya hay algo a las ${oc.map(h12).join(", ")}. Muévelo primero.`);
      for(const h of l) await guardaCita(nid(),{tipo:"bloqueo",fecha:c.fecha,hora:h,cons:+v.cons,motivo:v.motivo,estado:"Bloqueo",creado:new Date().toISOString()}); }});
}
async function verCita(id){
  const c=citas.find(x=>x.id===id); if(!c) return; const ed=A.editaAgenda();
  if(c.tipo==="bloqueo"){ if(!ed) return; const junto=citas.filter(x=>x.tipo==="bloqueo"&&x.fecha===c.fecha&&x.cons===c.cons&&x.motivo===c.motivo&&x.slot);
    const r=await ventana(c.motivo,`<p>${esc(fmtDMY(c.fecha))}, ${h12(c.hora)} · Consultorio ${c.cons}</p>`,{ok:"Liberar este espacio",extra:junto.length>1?`<button class="btn ghost" type="button" data-t>Liberar los ${junto.length}</button>`:"",al:(d,cierra)=>{ const b=d.querySelector("[data-t]"); if(b) b.onclick=()=>cierra("todos"); }});
    if(!r) return; try{ for(const x of r==="todos"?junto:[c]) await guardaCita(x.id,{...x,estado:"Cancelada"}); }catch(e){ aviso(e.message,true); } return; }
  const x=A.expMap()[c.expId];
  const r=await ventana(c.nombre,`<p class="small muted">${esc(c.motivo||"")}${c.telefono?" · "+esc(c.telefono):""}${c.notas?"<br>"+esc(c.notas):""}</p><label>Estado<select name="estado" ${ed?"":"disabled"}>${opt(EST,c.estado)}</select></label>${camposHora(c)}<div class="row">${x?`<button class="btn sm" type="button" data-go="exp">Abrir expediente</button>${vende()?'<button class="btn sm" type="button" data-go="pos">Cobrar en POS</button>':""}`:'<span class="small muted">Su expediente ya no existe.</span>'}</div>`,
    {ok:ed?"Guardar":"",extra:ed?'<button class="btn danger" type="button" data-go="del" style="margin-right:auto">Cancelar cita</button>':"",no:"Cerrar",al:(d,cierra)=>{ ligaHora(d); $$("[data-go]",d).forEach(b=>b.onclick=()=>cierra({go:b.dataset.go})); },
     valida:async v=>{ revisaHora(v); const n={...c,estado:v.estado,fecha:v.fecha,hora:v.hora,cons:+v.cons}; const movio=n.fecha!==c.fecha||n.hora!==c.hora||n.cons!==c.cons;
      if(v.estado==="No acudió"&&!movio) n.cons=0; else if(movio&&c.estado==="No acudió"&&n.cons) n.estado=v.estado==="No acudió"?"Próxima":v.estado; await guardaCita(c.id,n); }});
  if(!r||!r.go) return;
  if(r.go==="exp"){ if(ed&&c.fecha===hoy()&&["Próxima","Llegó"].includes(c.estado)) guardaCita(c.id,{...c,estado:"En consulta"}).catch(()=>{}); showTab("expedientes"); openExp(c.expId); }
  if(r.go==="pos"){ if(ed&&["Próxima","Llegó","En consulta"].includes(c.estado)) guardaCita(c.id,{...c,estado:"Piso de ventas"}).catch(()=>{}); venderA(c.expId,c.id); }
  if(r.go==="del"&&await ask("¿Cancelar esta cita?",`<p><b>${esc(c.nombre)}</b> · ${esc(fmtDMY(c.fecha))}, ${h12(c.hora)}</p><p>El horario queda libre.</p>`,"Cancelar cita","Regresar",true)) guardaCita(c.id,{...c,estado:"Cancelada"}).then(()=>aviso("Cita cancelada")).catch(e=>aviso(e.message,true));
}
function pintaAgenda(){
  const p=el("panel-agenda"); if(!p||p.hidden) return; const h=horario(dia), ed=A.editaAgenda();
  const lab=new Date(dia+"T12:00:00").toLocaleDateString("es-MX",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
  const mapa={}; citas.forEach(c=>{ if(c.slot&&c.fecha===dia) mapa[c.hora+"|"+c.cons]=c; });
  const chip=c=>c.tipo==="bloqueo"?`<button type="button" class="ag-b" data-c="${esc(c.id)}">${esc(c.motivo)}</button>`:`<button type="button" class="ag-c" data-c="${esc(c.id)}" ${ed?'draggable="true"':""} title="${esc(c.nombre+" · "+c.estado)}"><i style="background:${ESTC[c.estado]||"#888"}"></i><span>${esc(c.nombre)}</span></button>`;
  const re=citas.filter(c=>c.estado!=="Cancelada"&&c.tipo!=="bloqueo"&&!c.cons).sort((a,b)=>a.fecha<b.fecha?1:-1);
  const fuera=Object.values(mapa).filter(c=>!h||!horas(dia).includes(c.hora));
  const y=p.querySelector(".ag-g")?.scrollTop||0;
  p.innerHTML=`<section class="step"><div class="ag-top"><div class="row"><button class="btn ghost sm" data-d="-1" type="button" aria-label="Día anterior">‹</button><button class="btn ghost sm" data-d="0" type="button">Hoy</button><button class="btn ghost sm" data-d="1" type="button" aria-label="Día siguiente">›</button><input type="date" value="${dia}" aria-label="Ir a la fecha"></div><h2>${esc(lab[0].toUpperCase()+lab.slice(1))}</h2>${ed?'<button class="btn sm" type="button" data-nueva>+ Nueva cita</button>':""}</div>
    <div class="ag-ley">${EST.map(e=>`<span><i style="background:${ESTC[e]}"></i>${e}</span>`).join("")}</div>
    ${h?`<div class="ag-g"><div class="ag-h"></div><div class="ag-h">Consultorio 1</div><div class="ag-h">Consultorio 2</div><div class="ag-h">Para reasignar (${re.length})</div>
      <div class="ag-re" data-re style="grid-row:2/span ${horas(dia).length}">${re.map(c=>`<div>${chip(c)}<span class="small muted">${esc(fmtDMY(c.fecha))}</span></div>`).join("")||'<p class="small muted">Las citas que no acudieron aparecen aquí para darles otra fecha.</p>'}</div>
      ${horas(dia).map((t,i)=>`<div class="ag-t${t.endsWith(":00")?" en":""}" style="grid-row:${i+2}">${t.endsWith(":00")||t.endsWith(":30")?h12(t):t.slice(3)}</div>`+[1,2].map(k=>{ const c=mapa[t+"|"+k]; return `<div class="ag-s${t.endsWith(":00")?" en":""}" style="grid-row:${i+2};grid-column:${k+1}" data-s="${t}|${k}">${c?chip(c):ed?`<button type="button" class="ag-v" aria-label="Agendar a las ${h12(t)}, consultorio ${k}"></button>`:""}</div>`; }).join("")).join("")}</div>`:`<p class="msg info">Los domingos no hay consulta.</p>${re.map(chip).join("")}`}
    ${fuera.length?`<p class="small">Fuera de horario: ${fuera.map(chip).join(" ")}</p>`:""}</section>`;
  const g=p.querySelector(".ag-g"); if(g) g.scrollTop=y;
  $$("[data-d]",p).forEach(b=>b.onclick=()=>{ dia=+b.dataset.d?masDias(dia,+b.dataset.d):hoy(); pintaAgenda(); }); p.querySelector("input[type=date]").onchange=e=>{ if(e.target.value){ dia=e.target.value; pintaAgenda(); } };
  const n=p.querySelector("[data-nueva]"); if(n) n.onclick=()=>{ const l=horas(dia).find(t=>!mapa[t+"|1"]&&(dia!==hoy()||t>=hm(new Date().getHours()*60))); nuevaCita({hora:l||"09:00"}); };
  $$("[data-c]",p).forEach(b=>{ b.onclick=()=>verCita(b.dataset.c); b.ondragstart=e=>e.dataTransfer.setData("text/plain",b.dataset.c); });
  $$(".ag-v",p).forEach(b=>b.onclick=()=>{ const [t,k]=b.parentNode.dataset.s.split("|"); nuevaCita({hora:t,cons:+k}); });
  if(ed) $$("[data-s],[data-re]",p).forEach(s=>{ s.ondragover=e=>{ e.preventDefault(); s.classList.add("over"); }; s.ondragleave=()=>s.classList.remove("over");
    s.ondrop=async e=>{ e.preventDefault(); s.classList.remove("over"); const c=citas.find(x=>x.id===e.dataTransfer.getData("text/plain")); if(!c) return; const [t,k]=(s.dataset.s||"").split("|");
      try{ await guardaCita(c.id,s.dataset.s?{...c,fecha:dia,hora:t,cons:+k,estado:c.estado==="No acudió"?"Próxima":c.estado}:{...c,cons:0}); }catch(x){ aviso(x.message,true); } }; });
}

/* ================= POS ================= */
let vista="venta", practica=true, tocoModo=false, B=null, notaSel=null, fNota="todas", qNota="", rep={tipo:"dia",dia:hoy(),mes:hoy().slice(0,7)};
const nuevoB=()=>({uid:uid(),expId:null,citaId:null,nombre:"",items:[],convenio:"",promo:"",cupon:"",extra:"",entrega:"",notas:"",armCli:"",pagos:[{forma:"Efectivo",monto:""}],recibe:""});
B=nuevoB();
const auto=()=>!!cfg.autonomoDesde;
const act=l=>(l||[]).filter(e=>e.activo!==false);
const precioDe=(d,conv)=>conv&&d.precioConvenio!=null?+d.precioConvenio:+d.precio;
const precioLn=l=>{ if(l.precio!==""&&l.precio!=null&&esAdmin()) return r2(l.precio); const d=inv[l.inv]||{}, p=precioDe(d,B.convenio); return l.media?r2(p/2):r2(p); };
function cuenta(){
  let sub=0,mica=false,arm=null,paq=null; B.items.forEach(l=>{ const d=inv[l.inv]||{},p=precioLn(l); sub+=r2(p*l.cant); if(d.cat==="Mica") mica=true; if(d.cat==="Armazón"){ arm=Math.max(arm??0,p); if(+d.precioPaquete>0) paq=Math.max(paq??-1e9,p-d.precioPaquete); } }); sub=r2(sub);
  const pm=act(cfg.promos).find(e=>e.id===B.promo), cu=act(cfg.cupones).find(e=>e.id===B.cupon); let des=0,av="";
  if(pm){ if(B.convenio&&pm.sinConvenio) av=`Ya lleva precios de convenio; «${pm.t}» no se suma.`; else if(pm.tipo==="armazon"||pm.tipo==="paquete"){ if(!mica||arm==null) av="Esa promoción necesita armazón y mica en la nota."; else if(pm.tipo==="armazon") des=arm; else if(!(paq>0)) av="Ese armazón no tiene precio de paquete."; else des=paq; } else des=pm.tipo==="monto"?+pm.valor:r2(sub*pm.valor/100);
    if(!av&&pm.forma&&B.pagos.some(g=>+g.monto>0&&!g.forma.startsWith(pm.forma))) av=`«${pm.t}» solo aplica pagando con ${pm.forma.toLowerCase()}.`; }
  des=Math.min(des,sub); if(cu) des=Math.min(sub,des+(cu.tipo==="monto"?+cu.valor:r2((sub-des)*cu.valor/100))); if(esAdmin()&&+B.extra>0) des=Math.min(sub,des+r2(B.extra)); des=r2(des);
  const falta=B.items.find(l=>(inv[l.inv]||{}).lista==="Convenios"&&!B.convenio); if(falta) av="Hay un producto con precio de convenio: elige el convenio del paciente.";
  const ojo=B.items.find(l=>l.media&&!l.ojo); if(ojo) av="Indica si la pieza suelta es para OD u OS.";
  const tot=r2(sub-des), pag=r2(B.pagos.reduce((a,g)=>a+(+g.monto||0),0)); if(pag>tot&&B.items.length) av=av||"El pago es mayor que el total.";
  return {sub,des,tot,pag,saldo:r2(tot-pag),av};
}
function venderA(expId,citaId=null){ if(!vende()) return; if(B.items.length||B.expId){ if(B.expId!==expId){ const it=B.items; B=nuevoB(); B.items=it; } } B.expId=expId; B.citaId=citaId; B.nombre=(A.expMap()[expId]||{}).nombre||B.nombre; vista="venta"; if(!tocoModo) practica=!auto(); showTab("pos"); pintaPos(); if(practica) aviso("Estás en Práctica: esta nota no contará."); }
function pintaPos(){
  const p=el("panel-pos"); if(!p||p.hidden) return; if(!tocoModo) practica=!auto();
  p.innerHTML=`<div class="pv-modo ${practica?"pr":"re"}"><div><b>${practica?"PRÁCTICA":"Ventas reales"}</b><span>${practica?"Órdenes ficticias: no tocan inventario, expedientes, reportes ni Dashboard, y no cuentan para el cambio desde optivalle.":auto()?`El Asistente trabaja por su cuenta desde el ${esc(fmtDMY(cfg.autonomoDia))} (nota ${esc(cfg.autonomoNota)}).`:"Optivalle sigue siendo el origen. La primera nota que se guarde aquí hará el cambio definitivo."}</span></div>
    <div class="theme" role="radiogroup" aria-label="Modo"><button type="button" role="radio" data-mo="1" aria-checked="${practica}">Práctica</button><button type="button" role="radio" data-mo="0" aria-checked="${!practica}">Real</button></div></div>
    <div class="pv-nav" role="tablist">${[["venta","Nueva nota"],["notas","Notas y abonos"],["reporte","Reportes"]].map(([k,t])=>`<button type="button" role="tab" data-v="${k}" aria-selected="${vista===k}">${t}</button>`).join("")}</div><div id="posC"></div>`;
  $$("[data-mo]",p).forEach(b=>b.onclick=()=>{ tocoModo=true; practica=b.dataset.mo==="1"; notaSel=null; pintaPos(); }); $$("[data-v]",p).forEach(b=>b.onclick=()=>{ vista=b.dataset.v; notaSel=null; pintaPos(); });
  ({venta:pVenta,notas:pNotas,reporte:pReporte})[vista](el("posC"));
}
function pVenta(c){
  if(!practica&&!auto()&&!esAdmin()){ c.innerHTML=`<section class="step"><p class="msg info">Las ventas reales todavía se capturan en optivalle. La primera nota real la genera un Administrador. Mientras tanto puedes usar <b>Práctica</b>.</p></section>`; return; }
  c.innerHTML=`<div class="pv-cols"><div class="pv-izq">
    <section class="step"><h2>1. Paciente</h2>${practica?`<label class="pv-f">Paciente ficticio<input id="pvNom" value="${esc(B.nombre)}" placeholder="Escribe cualquier nombre" autocomplete="off"></label>`:PQ}<label class="pv-f">Convenio<select id="pvConv">${opt([["","Sin convenio"],...act(cfg.convenios).map(e=>e.t)],B.convenio)}</select></label></section>
    <section class="step"><h2>2. Artículos</h2><div class="toolbar"><input class="search" id="pvQ" type="search" placeholder="Buscar por descripción o SKU" autocomplete="off" aria-label="Buscar artículo"><select id="pvCat" aria-label="Categoría">${opt([["","Todas"],...CATS],"")}</select></div><div id="pvRes" class="pv-res"></div></section></div>
    <section class="step pv-der"><h2>3. Nota</h2><div id="pvIt"></div><div id="pvPie"></div></section></div>`;
  if(practica) el("pvNom").oninput=e=>{ B.nombre=e.target.value; }; else selPac(c,A.expMap()[B.expId]||null,x=>{ B.expId=x?x.id:null; if(!x) B.citaId=null; });
  el("pvConv").onchange=e=>{ B.convenio=e.target.value; res(); lineas(); };
  const res=()=>{ const q=norm(el("pvQ").value).split(" ").filter(Boolean), cat=el("pvCat").value; const l=invL().filter(d=>d.activo!==false&&(!cat||d.cat===cat)&&(d.lista!=="Convenios"||B.convenio)).filter(d=>{ const t=norm(d.codigo+" "+d.desc); return q.every(w=>t.includes(w)); }).sort((a,b)=>CATS.indexOf(a.cat)-CATS.indexOf(b.cat)||String(a.desc).localeCompare(b.desc,"es"));
    const box=el("pvRes"); box.innerHTML=l.map(d=>`<button type="button" class="pv-op" data-i="${esc(d.id)}" ${d.llevaStock&&d.stock<=0&&!practica?"disabled":""}><span class="pv-d"><b>${esc(d.desc)}</b><span class="small muted">${esc([d.codigo,d.lista!=="General"?LISTAS[d.lista]:"",d.llevaStock?(d.stock>0?d.stock+" en existencia":"Agotado"):""].filter(Boolean).join(" · "))}</span></span><span class="mono">${$m(precioDe(d,B.convenio))}</span></button>`).join("")||`<p class="small muted">${invL().length?"Ningún artículo coincide.":"El catálogo todavía no se carga."}</p>`;
    $$("[data-i]",box).forEach(b=>b.onclick=()=>{ const d=inv[b.dataset.i]; const y=d.cat!=="Armazón"&&B.items.find(x=>x.inv===b.dataset.i&&!x.media); if(y) y.cant++; else B.items.push({inv:b.dataset.i,cant:1,modelo:"",media:false,ojo:"",precio:""}); lineas(); }); };
  el("pvQ").oninput=res; el("pvCat").onchange=res; res(); lineas(); c._res=res;
}
function lineas(){
  const b=el("pvIt"); if(!b) return; const adm=esAdmin(); B.items=B.items.filter(l=>inv[l.inv]);
  b.innerHTML=B.items.map((l,i)=>{ const d=inv[l.inv]; return `<div class="pv-ln" data-l="${i}"><div class="pv-lt"><b>${esc(d.desc)}</b><button type="button" class="pv-x" data-x aria-label="Quitar ${esc(d.desc)}">×</button></div>
    ${d.cat==="Armazón"?`<input data-k="modelo" value="${esc(l.modelo)}" placeholder="Marca, modelo y color" aria-label="Modelo del armazón" maxlength="80">`:""}
    ${d.porPar?`<div class="row"><div class="theme" role="radiogroup" aria-label="Cantidad de piezas"><button type="button" role="radio" data-me="0" aria-checked="${!l.media}">Par</button><button type="button" role="radio" data-me="1" aria-checked="${l.media}">1 unidad</button></div>${l.media?`<div class="theme" role="radiogroup" aria-label="Ojo"><button type="button" role="radio" data-oj="OD" aria-checked="${l.ojo==="OD"}">OD</button><button type="button" role="radio" data-oj="OS" aria-checked="${l.ojo==="OS"}">OS</button></div>`:""}</div>`:""}
    <div class="row pv-lp"><span class="pv-ct"><button type="button" data-c="-1" aria-label="Menos">−</button><span>${l.cant}</span><button type="button" data-c="1" aria-label="Más">+</button></span>${adm?`<label class="small">Precio <input data-k="precio" inputmode="decimal" value="${esc(l.precio)}" placeholder="${precioLn({...l,precio:""}).toFixed(2)}" style="width:96px"></label>`:`<span class="small muted">${$m(precioLn(l))} c/u</span>`}<b class="mono" data-imp>${$m(precioLn(l)*l.cant)}</b></div></div>`; }).join("")||'<p class="small muted">Toca un artículo para agregarlo.</p>';
  $$("[data-l]",b).forEach(r=>{ const l=B.items[+r.dataset.l]; r.querySelector("[data-x]").onclick=()=>{ B.items.splice(+r.dataset.l,1); lineas(); }; $$("[data-c]",r).forEach(x=>x.onclick=()=>{ l.cant=Math.max(1,l.cant+ +x.dataset.c); lineas(); }); $$("[data-me]",r).forEach(x=>x.onclick=()=>{ l.media=x.dataset.me==="1"; l.precio=""; if(!l.media) l.ojo=""; lineas(); }); $$("[data-oj]",r).forEach(x=>x.onclick=()=>{ l.ojo=x.dataset.oj; lineas(); });
    $$("[data-k]",r).forEach(x=>x.oninput=()=>{ l[x.dataset.k]=x.dataset.k==="precio"?x.value.replace(/[^\d.]/g,""):x.value; r.querySelector("[data-imp]").textContent=$m(precioLn(l)*l.cant); totales(); }); });
  pie();
}
function pie(){
  const b=el("pvPie"); if(!B.items.length){ b.innerHTML=""; return; } const conArm=B.items.some(l=>inv[l.inv].cat==="Armazón");
  b.innerHTML=`${conArm?"":`<label class="pv-f">Armazón del cliente<input data-b="armCli" value="${esc(B.armCli)}" placeholder="Modelo, o «Del cliente»" maxlength="80"></label>`}
    <div class="pv-2"><label class="pv-f">Promoción<select data-b="promo">${opt([["","Sin promoción"],...act(cfg.promos).filter(e=>!(B.convenio&&e.sinConvenio)).map(e=>[e.id,e.t])],B.promo)}</select></label><label class="pv-f">Cupón<select data-b="cupon">${opt([["","Sin cupón"],...act(cfg.cupones).map(e=>[e.id,e.t])],B.cupon)}</select></label></div>
    <div class="pv-2">${esAdmin()?`<label class="pv-f">Descuento extra ($)<input data-b="extra" inputmode="decimal" value="${esc(B.extra)}"></label>`:""}<label class="pv-f">Fecha de entrega<input type="date" data-b="entrega" value="${esc(B.entrega)}"></label></div><label class="pv-f">Notas<input data-b="notas" value="${esc(B.notas)}" maxlength="400"></label>
    <div class="pv-tot" id="pvTot"></div><span class="label">Pago</span><div id="pvPg"></div><div class="row"><button class="btn ghost sm" type="button" data-q="60">Anticipo 60%</button><button class="btn ghost sm" type="button" data-q="100">Pago completo</button>${B.pagos.length<4?'<button class="btn ghost sm" type="button" data-q="otra">+ Otra forma</button>':""}</div>
    <p class="small pv-err" id="pvAv" role="status"></p><div class="row"><button class="btn" type="button" id="pvOk">${practica?"Guardar práctica":"Generar nota"}</button><button class="btn ghost" type="button" id="pvLim">Vaciar</button></div>`;
  $$("[data-b]",b).forEach(i=>{ const f=()=>{ B[i.dataset.b]=i.dataset.b==="extra"?i.value.replace(/[^\d.]/g,""):i.value; totales(); }; i.oninput=f; i.onchange=f; });
  const pg=()=>{ const g=el("pvPg"); g.innerHTML=B.pagos.map((x,i)=>`<div class="pv-pg"><select data-pf="${i}" aria-label="Forma de pago">${opt(FORMAS,x.forma)}</select><input data-pm="${i}" inputmode="decimal" value="${esc(x.monto)}" placeholder="0.00" aria-label="Monto">${B.pagos.length>1?`<button type="button" class="pv-x" data-px="${i}" aria-label="Quitar pago">×</button>`:""}</div>`).join("")+(B.pagos.some(x=>x.forma==="Efectivo")?`<label class="small pv-cam">Recibe en efectivo <input id="pvRec" inputmode="decimal" value="${esc(B.recibe)}" placeholder="0.00"> <b id="pvCam"></b></label>`:"");
    $$("[data-pf]",g).forEach(i=>i.onchange=()=>{ B.pagos[+i.dataset.pf].forma=i.value; pg(); totales(); }); $$("[data-pm]",g).forEach(i=>i.oninput=()=>{ i.value=i.value.replace(/[^\d.]/g,""); B.pagos[+i.dataset.pm].monto=i.value; totales(); }); $$("[data-px]",g).forEach(i=>i.onclick=()=>{ B.pagos.splice(+i.dataset.px,1); pie(); }); const r=el("pvRec"); if(r) r.oninput=()=>{ B.recibe=r.value; totales(); }; };
  pg(); $$("[data-q]",b).forEach(x=>x.onclick=()=>{ if(x.dataset.q==="otra") B.pagos.push({forma:"Tarjeta débito",monto:""}); else B.pagos=[{forma:B.pagos[0].forma,monto:r2(cuenta().tot*x.dataset.q/100).toFixed(2)}]; pie(); });
  el("pvLim").onclick=async()=>{ if(await ask("¿Vaciar la nota?","<p>Se quitan los artículos y pagos capturados.</p>","Vaciar")){ B=nuevoB(); pintaPos(); } }; el("pvOk").onclick=generar; totales();
}
function totales(){ const t=cuenta(), b=el("pvTot"); if(!b) return;
  b.innerHTML=`<div><span>Subtotal</span><span>${$m(t.sub)}</span></div>${t.des?`<div><span>Descuento</span><span>−${$m(t.des)}</span></div>`:""}<div class="g"><span>Total</span><span>${$m(t.tot)}</span></div><div><span>Paga hoy</span><span>${$m(t.pag)}</span></div><div class="${t.saldo>0?"d":""}"><span>Saldo</span><span>${$m(Math.max(0,t.saldo))}</span></div>`;
  el("pvAv").textContent=t.av; el("pvOk").disabled=!!t.av; const c=el("pvCam"); if(c){ const ef=B.pagos.filter(x=>x.forma==="Efectivo").reduce((a,x)=>a+(+x.monto||0),0), d=(+B.recibe||0)-ef; c.textContent=+B.recibe>0?(d>=0?`Cambio: ${$m(d)}`:`Faltan ${$m(-d)}`):""; } }
async function generar(){
  const t=cuenta(); if(t.av) return; const x=A.expMap()[B.expId], pr=practica; if(!pr&&!x){ aviso("Elige al paciente.",true); return; }
  const cambio=!pr&&!auto();
  if(cambio){ const r=await ventana("Primera nota real: cambio definitivo",`<p>Con esta nota el Asistente <b>deja de usar optivalle como origen</b> y sigue por su cuenta:</p><ul><li>El inventario se descuenta desde aquí y ya no se copia de optivalle.</li><li>Los pacientes y órdenes de optivalle se reciben solo hasta terminar el día de hoy.</li><li>Todas las ventas nuevas deben hacerse aquí.</li></ul><p><b>Antes de continuar:</b> sincroniza una última vez en la computadora de la tienda y revisa las existencias en Inventario.</p><p>Si solo quieres ensayar, cancela y usa Práctica.</p><label>Escribe CAMBIAR para confirmar<input name="c" autocomplete="off"></label>`,{ok:"Hacer el cambio",valida:v=>{ if(v.c.toUpperCase()!=="CAMBIAR") throw new Error("Escribe CAMBIAR para confirmar."); }}); if(!r) return; }
  else if(!(await ask(pr?"¿Guardar esta práctica?":"¿Generar la nota?",`<p><b>${esc(pr?(B.nombre||"Paciente ficticio"):x.nombre)}</b></p><p>Total ${$m(t.tot)} · paga ${$m(t.pag)} · saldo ${$m(t.saldo)}</p>`,pr?"Guardar práctica":"Generar nota"))) return;
  const b=el("pvOk"); b.disabled=true;
  try{ const n=await rpc("odv_pos_nota",{uid:B.uid,prueba:pr,confirmaCambio:cambio,expId:pr?null:B.expId,nombre:B.nombre,citaId:B.citaId,convenio:B.convenio,promo:B.promo,cupon:B.cupon,descuentoExtra:esAdmin()?B.extra:"",fechaEntrega:B.entrega,notas:B.notas,armazonCliente:B.armCli,totalVisto:t.tot.toFixed(2),
      items:B.items.map(l=>({inv:l.inv,cant:l.cant,modelo:l.modelo,media:l.media,ojo:l.ojo,...(esAdmin()&&l.precio!==""?{precio:String(r2(l.precio))}:{})})),pagos:B.pagos.filter(g=>+g.monto>0).map(g=>({forma:g.forma,monto:r2(g.monto).toFixed(2)}))});
    const ci=citas.find(q=>q.id===B.citaId); if(!pr&&ci) guardaCita(ci.id,{...ci,estado:"Atendida"}).catch(()=>{});
    const L=pr?pruebas:notas; if(!L.some(q=>q.folio===n.folio)) L.unshift(n); if(cambio) cfg={...cfg,autonomoDesde:n.creado,autonomoDia:n.fecha,autonomoNota:n.folio};
    B=nuevoB(); vista="notas"; notaSel=n.folio; aviso(`Nota ${n.folio} guardada`); pintaPos();
    if(cambio) ask("El Asistente ya es autónomo",`<p>La nota <b>${esc(n.folio)}</b> hizo el cambio. Pendientes para hoy:</p><ul><li>Avisar al equipo que ya no capture en optivalle.</li><li>Verificar las existencias físicas contra Inventario.</li><li>Mañana, cerrar la pestaña de sincronización de la computadora de la tienda.</li></ul>`,"Entendido","Cerrar");
  }catch(e){ if(/precios cambiaron/.test(e.message)) lineas(); el("pvAv").textContent=e.message; aviso(e.message,true); b.disabled=false; }
}
const lista=()=>practica?pruebas:notas;
const chipE=n=>`<span class="chip ${n.estado==="Cancelada"?"bad":n.estado==="Entregado"?"ok":n.estado==="Listo"?"":"warn"}">${esc(n.estado)}</span>${n.saldo>0&&n.estado!=="Cancelada"?`<span class="chip bad">Debe ${$m(n.saldo)}</span>`:""}`;
function pNotas(c){
  if(notaSel){ const n=lista().find(x=>x.folio===notaSel); if(n) return pNota(c,n); notaSel=null; }
  const F={todas:["Todas",()=>true],saldo:["Con saldo",n=>n.saldo>0&&n.estado!=="Cancelada"],proc:["En proceso",n=>n.estado==="En proceso"],listo:["Listas",n=>n.estado==="Listo"],can:["Canceladas",n=>n.estado==="Cancelada"]};
  c.innerHTML=`<section class="step"><div class="toolbar"><input class="search" type="search" id="ntQ" value="${esc(qNota)}" placeholder="Folio, paciente o teléfono" aria-label="Buscar nota"><select id="ntF" aria-label="Filtrar">${opt(Object.entries(F).map(([k,v])=>[k,`${v[0]} (${lista().filter(v[1]).length})`]),fNota)}</select>${practica&&pruebas.length?'<button class="btn danger sm" type="button" id="ntV">Vaciar práctica</button>':""}</div><div class="hist" id="ntL"></div></section>`;
  const L=()=>{ const q=norm(qNota), l=lista().filter(F[fNota][1]).filter(n=>!q||norm([n.folio,n.nombre,n.telefono].join(" ")).includes(q)).slice(0,150); el("ntL").innerHTML=l.map(n=>`<div class="hitem"><div style="min-width:0"><div class="t">${esc(n.folio)} · ${esc(n.nombre)}</div><div class="s">${esc(fmtDMY(n.fecha))} · ${$m(n.total)} · ${esc(n.items.map(i=>i.desc).join(", ").slice(0,90))}</div><div class="row" style="margin-top:4px">${chipE(n)}</div></div><button class="btn ghost sm" type="button" data-n="${esc(n.folio)}">Abrir</button></div>`).join("")||`<p class="small muted">${practica?"Aún no hay órdenes de práctica.":"Aún no hay notas."}</p>`; $$("[data-n]",el("ntL")).forEach(b=>b.onclick=()=>{ notaSel=b.dataset.n; pintaPos(); }); };
  el("ntQ").oninput=e=>{ qNota=e.target.value; L(); }; el("ntF").onchange=e=>{ fNota=e.target.value; L(); }; L();
  const v=el("ntV"); if(v) v.onclick=async()=>{ if(!(await ask("¿Vaciar la práctica?",`<p>Se borran las ${pruebas.length} órdenes ficticias y su caja. Las ventas reales no se tocan.</p>`,"Vaciar práctica","Cancelar",true))) return; try{ await rpc("odv_pos_vaciar_practica"); pruebas=[]; cajaP={}; aviso("Práctica vacía"); pintaPos(); }catch(e){ aviso(e.message,true); } };
}
const ln=i=>`${i.media?`1 pieza (${i.ojo}) de `:""}${i.desc}${i.modelo?" · "+i.modelo:""}`;
function pNota(c,n){
  const can=n.estado==="Cancelada";
  c.innerHTML=`<section class="step"><button class="btn ghost sm" type="button" data-a="vol" style="align-self:flex-start">‹ Notas</button><div class="step-head"><h2>${esc(n.folio)} · ${esc(n.nombre)}</h2></div><p class="small muted">${esc(fmtDMY(n.fecha))}, ${esc(hora(n.creado))} · ${esc(n.por)}${n.convenio?" · Convenio: "+esc(n.convenio):""}${n.fechaEntrega?" · Entrega "+esc(fmtDMY(n.fechaEntrega)):""}</p><div class="row">${chipE(n)}</div>
    ${can?`<p class="msg bad">Cancelada el ${esc(fmtDMY(n.cancelada.dia))} por ${esc(n.cancelada.por)}: ${esc(n.cancelada.motivo)}. Devuelto: ${$m(n.cancelada.devuelto)}.</p>`:""}
    <div class="tablebox"><table><thead><tr><th>Cant.</th><th>Artículo</th><th>Precio</th><th>Importe</th></tr></thead><tbody>${n.items.map(i=>`<tr><td>${i.cant}</td><td style="white-space:normal">${esc(ln(i))}</td><td>${$m(i.precio)}</td><td>${$m(i.importe)}</td></tr>`).join("")}</tbody></table></div>
    <div class="pv-tot"><div><span>Subtotal</span><span>${$m(n.subtotal)}</span></div>${n.descuento?`<div><span>Descuento${n.promo||n.cupon?" · "+esc([n.promo,n.cupon].filter(Boolean).join(" + ")):""}</span><span>−${$m(n.descuento)}</span></div>`:""}<div class="g"><span>Total</span><span>${$m(n.total)}</span></div><div><span>Pagado</span><span>${$m(n.pagado)}</span></div><div class="${n.saldo>0?"d":""}"><span>Saldo</span><span>${$m(n.saldo)}</span></div></div>
    <div class="hist"><span class="label">Pagos</span>${n.pagos.map((g,i)=>`<div class="hitem"><div><div class="t">${esc(g.folio)} · ${$m(g.monto)}</div><div class="s">${esc(fmtDMY(g.fecha))} · ${esc(g.forma)} · ${esc(g.por)}${g.devuelto?" · Devuelto":""}</div></div><button class="btn ghost sm" type="button" data-ip="${i}">Imprimir pago</button></div>`).join("")||'<p class="small muted">Sin pagos.</p>'}</div>
    <div class="row"><button class="btn" type="button" data-a="imp">Imprimir nota de venta</button>${!can&&n.saldo>0?'<button class="btn" type="button" data-a="abo">Registrar pago</button>':""}${!can?`<label class="small">Estado <select data-a="est">${opt(["En proceso","Listo","Entregado"],n.estado)}</select></label>`:""}${n.expId&&A.expMap()[n.expId]?'<button class="btn ghost" type="button" data-a="exp">Abrir expediente</button>':""}${esAdmin()&&!can?'<button class="btn danger" type="button" data-a="can">Cancelar nota</button>':""}</div></section>`;
  const on=(a,f,ev="onclick")=>{ const b=c.querySelector(`[data-a="${a}"]`); if(b) b[ev]=f; }, pon=m=>{ const L=lista(),i=L.findIndex(x=>x.folio===m.folio); if(i>=0) L[i]=m; pintaPos(); };
  on("vol",()=>{ notaSel=null; pintaPos(); }); on("imp",()=>impNota(n)); on("exp",()=>{ showTab("expedientes"); openExp(n.expId); }); $$("[data-ip]",c).forEach(b=>b.onclick=()=>impPago(n,+b.dataset.ip));
  on("abo",async()=>{ const id=uid(); const m=await ventana(`Pago a la nota ${n.folio}`,`<p>Saldo pendiente: <b>${$m(n.saldo)}</b></p><label>Forma de pago<select name="forma">${opt(FORMAS)}</select></label><label>Monto<input name="monto" inputmode="decimal" value="${(+n.saldo).toFixed(2)}"></label><label>Referencia (opcional)<input name="ref" maxlength="60"></label>`,{ok:"Cobrar",valida:v=>rpc("odv_pos_pago",{folio:n.folio,uid:id,pagos:[{forma:v.forma,monto:v.monto,ref:v.ref}]})}); if(m){ pon(m); if(await ask("Pago cobrado",`<p>${$m(m.pagos[m.pagos.length-1].monto)} · saldo ${$m(m.saldo)}</p>`,"Imprimir nota de pago","Cerrar")) impPago(m,m.pagos.length-1); } });
  on("est",async e=>{ try{ pon(await rpc("odv_pos_estado",{folio:n.folio,estado:e.target.value})); aviso("Estado actualizado"); }catch(x){ aviso(x.message,true); e.target.value=n.estado; } },"onchange");
  on("can",async()=>{ const m=await ventana(`Cancelar la nota ${n.folio}`,`<p>Se devuelven ${$m(n.pagado)} y la nota deja de contar en los reportes. No se puede deshacer.</p><label>Motivo<input name="motivo" maxlength="300"></label><label class="pv-ch"><input type="checkbox" name="regresa" checked> Regresar los artículos al inventario</label>`,{ok:"Cancelar nota",no:"Regresar",valida:v=>rpc("odv_pos_cancelar",{folio:n.folio,...v})}); if(m){ pon(m); aviso("Nota cancelada"); } });
}
/* ---- Impresión: ticket o carta según la impresora ---- */
const tk=(t,html,n)=>printDoc(t,`${n&&n.prueba?'<div class="nt-pr">PRÁCTICA · SIN VALOR</div>':""}${html}`,{nota:true});
const fila=(a,b,c="")=>`<div class="nt-f ${c}"><span>${a}</span><span>${b}</span></div>`;
const cab=n=>`<p><b>${esc(n.nombre)}</b>${n.expFolio?`<br>Expediente ${esc(n.expFolio)}`:""}${n.telefono?`<br>Tel. ${esc(n.telefono)}`:""}${n.convenio?`<br>Convenio: ${esc(n.convenio)}`:""}</p>`;
function impNota(n){ tk("Nota de venta",`<div class="nt-fo">${esc(n.folio)}</div><p class="nt-c">${esc(fmtDMY(n.fecha))} · ${esc(hora(n.creado))}</p>${n.estado==="Cancelada"?'<div class="nt-pr">CANCELADA</div>':""}${cab(n)}<div class="nt-l">${n.items.map(i=>`<div>${i.cant} × ${esc(ln(i).slice(0,150))}</div>${fila(`${$m(i.precio)} c/u`,$m(i.importe))}`).join("")}</div>${n.armazonCliente?`<p>Armazón: ${esc(n.armazonCliente)}</p>`:""}
  ${fila("Subtotal",$m(n.subtotal))}${n.descuento?fila("Descuento"+(n.promo||n.cupon?`<br><small>${esc([n.promo,n.cupon].filter(Boolean).join(" + "))}</small>`:""),"−"+$m(n.descuento)):""}${fila("TOTAL",$m(n.total),"g")}${n.pagos.map(g=>fila(`${esc(g.forma)} ${esc(fmtDMY(g.fecha))}`,$m(g.monto))).join("")}${fila("SALDO",$m(n.saldo),"g")}${n.fechaEntrega?`<p>Fecha de entrega: <b>${esc(fmtDMY(n.fechaEntrega))}</b></p>`:""}${n.notas?`<p>${esc(n.notas)}</p>`:""}<p class="nt-c">Atendió: ${esc(n.por)}<br>¡Gracias por tu compra!</p>`,n); }
function impPago(n,i){ const g=n.pagos[i], ac=n.pagos.slice(0,i+1).reduce((a,x)=>a+ +x.monto,0); tk("Nota de pago",`<div class="nt-fo">${esc(g.folio)}</div><p class="nt-c">${esc(fmtDMY(g.fecha))} · ${esc(hora(g.creado))}</p>${g.devuelto?'<div class="nt-pr">DEVUELTO</div>':""}${cab(n)}${fila("Nota de venta",esc(n.folio))}${fila("Forma de pago",esc(g.forma))}${g.ref?fila("Referencia",esc(g.ref)):""}${fila("PAGÓ",$m(g.monto),"g")}${fila("Total de la nota",$m(n.total))}${fila("Pagado a la fecha",$m(ac))}${fila("SALDO",$m(n.total-ac),"g")}<p class="nt-c">Recibió: ${esc(g.por)}</p>`,n); }

/* ================= Reportes ================= */
function datosRep(de,a){
  const L=lista(), en=d=>d&&d>=de&&d<=a, ns=L.filter(n=>en(n.fecha)).sort((x,y)=>x.creado<y.creado?-1:1), viv=ns.filter(n=>n.estado!=="Cancelada"), cob=Object.fromEntries(FORMAS.map(f=>[f,0])), dev=Object.fromEntries(FORMAS.map(f=>[f,0])); const abonos=[];
  L.forEach(n=>n.pagos.forEach(g=>{ if(en(g.fecha)){ cob[g.forma]+=+g.monto; if(n.fecha!==g.fecha) abonos.push({n,g}); } if(en(g.devueltoDia)) dev[g.forma]+=+g.monto; }));
  const cs=Object.entries(practica?cajaP:caja).filter(([d])=>en(d)).map(([,v])=>v), gastos=cs.flatMap(c=>(c.gastos||[]).filter(g=>!g.quitado).map(g=>({...g,dia:c.dia}))), fondo=cs.reduce((s,c)=>s+(+c.fondo||0),0);
  const S=(l,f)=>r2(l.reduce((s,x)=>s+(+f(x)||0),0)), cobT=S(FORMAS,f=>cob[f]), devT=S(FORMAS,f=>dev[f]), gT=S(gastos,g=>g.monto);
  const agr=(f,v)=>{ const m={}; viv.forEach(n=>f(n).forEach(([k,x])=>{ m[k]=m[k]||[0,0]; m[k][0]+=x[0]; m[k][1]+=x[1]; })); return Object.entries(m).map(([k,x])=>({k,n:x[0],v:r2(x[1])})).sort((p,q)=>q.v-p.v); };
  return {ns,viv,cob,dev,abonos,gastos,fondo,cobT,devT,gT,venta:S(viv,n=>n.total),desc:S(viv,n=>n.descuento),saldo:S(viv,n=>n.saldo),porCobrar:L.filter(n=>n.saldo>0&&n.estado!=="Cancelada"),canc:L.filter(n=>n.cancelada&&en(n.cancelada.dia)),efectivo:r2(fondo+cob.Efectivo-dev.Efectivo-gT),
    prod:agr(n=>n.items.map(i=>[i.desc+(i.media?" (1 unidad)":""),[i.cant,i.importe]])),lis:agr(n=>n.items.map(i=>[LISTAS[i.lista]||LISTAS.General,[i.cant,i.importe]])),conv:agr(n=>n.convenio?[[n.convenio,[1,n.total]]]:[]),vend:agr(n=>[[n.por,[1,n.total]]]),dias:agr(n=>[[n.fecha,[1,n.total]]]).sort((p,q)=>p.k<q.k?-1:1)};
}
function pReporte(c){
  if(!jefe()) rep={tipo:"dia",dia:hoy(),mes:hoy().slice(0,7)}; const mes=rep.tipo==="mes", de=mes?rep.mes+"-01":rep.dia, a=mes?rep.mes+"-31":rep.dia, R=datosRep(de,a), T=(cols,rows,vac)=>rows.length?`<div class="tablebox"><table><thead><tr>${cols.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:`<p class="small muted">${vac}</p>`;
  const tit=mes?"Reporte mensual":"Reporte diario", per=mes?new Date(rep.mes+"-15T12:00:00").toLocaleDateString("es-MX",{month:"long",year:"numeric"}):fmtDMY(rep.dia);
  const sec=[["Notas",["Folio","Paciente","Total","Pagado","Saldo","Estado"],R.ns.map(n=>[esc(n.folio),esc(n.nombre),$m(n.total),$m(n.pagado),$m(n.saldo),esc(n.estado)]),"Sin notas."],
    ["Cobranza",["Forma","Cobrado","Devuelto","Neto"],FORMAS.map(f=>[f,$m(R.cob[f]),$m(R.dev[f]),$m(R.cob[f]-R.dev[f])]).concat([["<b>Total</b>",$m(R.cobT),$m(R.devT),`<b>${$m(R.cobT-R.devT)}</b>`]]),""],
    ["Abonos a notas de otros días",["Pago","Nota","Paciente","Forma","Monto"],R.abonos.map(({n,g})=>[esc(g.folio),esc(n.folio),esc(n.nombre),esc(g.forma),$m(g.monto)]),"Sin abonos."],
    ["Gastos",["Día","Concepto","Registró","Monto",""],R.gastos.map(g=>[esc(fmtDMY(g.dia)),esc(g.concepto),esc(g.por),$m(g.monto),jefe()?`<button class="pv-x" type="button" data-g="${esc(g.uid)}|${esc(g.dia)}" aria-label="Quitar gasto">×</button>`:""]),"Sin gastos."],
    ["Cancelaciones y devoluciones",["Nota","Paciente","Devuelto","Motivo","Por"],R.canc.map(n=>[esc(n.folio),esc(n.nombre),$m(n.cancelada.devuelto),esc(n.cancelada.motivo),esc(n.cancelada.por)]),"Sin cancelaciones."]];
  if(mes) sec.push(["Ventas por día",["Día","Notas","Venta"],R.dias.map(x=>[esc(fmtDMY(x.k)),x.n,$m(x.v)]),"Sin ventas."],["Productos más vendidos",["Producto","Cant.","Importe"],R.prod.slice(0,15).map(x=>[esc(x.k.slice(0,70)),x.n,$m(x.v)]),"Sin ventas."],["Ventas por lista de precios",["Lista","Cant.","Importe"],R.lis.map(x=>[esc(x.k),x.n,$m(x.v)]),"Sin ventas."],["Ventas por convenio",["Convenio","Notas","Total"],R.conv.map(x=>[esc(x.k),x.n,$m(x.v)]),"Sin ventas con convenio."],["Ventas por vendedor",["Vendedor","Notas","Total"],R.vend.map(x=>[esc(x.k),x.n,$m(x.v)]),"Sin ventas."]);
  sec.push(["Saldos por cobrar (todas las notas)",["Nota","Paciente","Teléfono","Saldo"],R.porCobrar.map(n=>[esc(n.folio),esc(n.nombre),esc(n.telefono||""),$m(n.saldo)]),"Nadie debe."]);
  const k=[["Ventas",$m(R.venta),`${R.viv.length} nota${R.viv.length===1?"":"s"}`],["Cobrado",$m(R.cobT-R.devT),"neto de devoluciones"],["Descuentos",$m(R.desc),""],mes?["Gastos",$m(R.gT),""]:["Efectivo en caja",$m(R.efectivo),`fondo ${$m(R.fondo)} + cobrado − devuelto − gastos`]];
  c.innerHTML=`<section class="step"><div class="ag-top">${jefe()?`<div class="theme" role="radiogroup" aria-label="Periodo"><button type="button" role="radio" data-t="dia" aria-checked="${!mes}">Día</button><button type="button" role="radio" data-t="mes" aria-checked="${mes}">Mes</button></div>${mes?`<input type="month" value="${rep.mes}" aria-label="Mes">`:`<input type="date" value="${rep.dia}" aria-label="Día">`}`:""}<h2>${tit} · ${esc(per)}</h2></div>${practica?'<p class="msg info">Reporte de Práctica: no son ventas reales.</p>':!auto()?'<p class="msg info">Las ventas reales aún se registran en optivalle; velas en el Dashboard de crecimiento.</p>':""}
    <div class="kpis">${k.map(([l,v,s])=>`<div class="kpi"><span class="label">${l}</span><b>${v}</b><small>${s}</small></div>`).join("")}</div>
    <div class="row">${!mes&&rep.dia===hoy()?'<button class="btn ghost sm" type="button" data-a="fon">Fondo inicial</button><button class="btn ghost sm" type="button" data-a="gas">+ Gasto</button>':""}<button class="btn sm" type="button" data-a="imp">Imprimir</button><button class="btn ghost sm" type="button" data-a="xls">Descargar Excel</button></div>
    ${sec.map(([t,h,r,v])=>`<div><span class="label">${t}</span>${T(h,r,v)}</div>`).join("")}</section>`;
  $$("[data-t]",c).forEach(b=>b.onclick=()=>{ rep.tipo=b.dataset.t; pintaPos(); }); const f=c.querySelector("input[type=month],input[type=date]"); if(f) f.onchange=()=>{ if(f.value){ rep[mes?"mes":"dia"]=f.value; pintaPos(); } };
  const on=(x,fn)=>{ const b=c.querySelector(`[data-a="${x}"]`); if(b) b.onclick=fn; }, pon=d=>{ (practica?cajaP:caja)[d.dia]=d; pintaPos(); };
  on("fon",async()=>{ const d=await ventana("Fondo inicial de caja",`<label>Efectivo con que abre la caja<input name="monto" inputmode="decimal" value="${R.fondo||""}"></label>`,{valida:v=>rpc("odv_pos_caja",{accion:"fondo",prueba:practica,monto:v.monto})}); if(d) pon(d); });
  on("gas",async()=>{ const id=uid(), d=await ventana("Gasto de caja",`<label>Concepto<input name="concepto" maxlength="120"></label><label>Monto<input name="monto" inputmode="decimal"></label>`,{valida:v=>rpc("odv_pos_caja",{accion:"gasto",uid:id,prueba:practica,...v})}); if(d) pon(d); });
  $$("[data-g]",c).forEach(b=>b.onclick=async()=>{ if(!(await ask("¿Quitar este gasto?","<p>Deja de contar en el corte. Queda registro de quién lo quitó.</p>","Quitar","Cancelar",true))) return; const [u,d]=b.dataset.g.split("|"); try{ pon(await rpc("odv_pos_caja",{accion:"quitar",prueba:practica,uid:u,dia:d})); }catch(e){ aviso(e.message,true); } });
  const lim=s=>String(s).replace(/<button.*?<\/button>/g,"");
  on("imp",()=>tk(tit,`<p class="nt-c"><b>${esc(per)}</b></p>${k.map(([l,v])=>fila(l,v)).join("")}${sec.map(([t,h,r,v])=>`<h3>${t}</h3>${r.length?`<div class="nt-ch">${r.map(x=>{ const y=x.map(lim).filter(q=>q!==""); return `<div class="nt-f"><span>${y.slice(0,-1).join(" · ")}</span><span>${y[y.length-1]}</span></div>`; }).join("")}</div><table class="pr-t nt-gr"><thead><tr>${h.filter(Boolean).map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${r.map(x=>`<tr>${x.slice(0,h.filter(Boolean).length).map(q=>`<td>${lim(q)}</td>`).join("")}</tr>`).join("")}</tbody></table>`:`<p>${v}</p>`}`).join("")}<p class="nt-c">Generó: ${esc(A.quien())} · ${esc(new Date().toLocaleString("es-MX"))}</p>`,{prueba:practica}));
  on("xls",()=>{ if(!window.XLSX){ aviso("No se pudo cargar el generador de Excel. Revisa tu conexión.",true); return; } const wb=XLSX.utils.book_new(), pl=s=>{ const t=document.createElement("div"); t.innerHTML=lim(s); const x=t.textContent; return /^−?-?\$[\d,.]+$/.test(x)?+x.replace(/[$,]/g,"").replace("−","-"):x; };
    XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([[`${tit} · ${per}${practica?" (PRÁCTICA)":""}`],...k.map(([l,v])=>[l,pl(v)])]),"Resumen"); sec.forEach(([t,h,r])=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([h.filter(Boolean),...r.map(x=>x.slice(0,h.filter(Boolean).length).map(pl))]),t.replace(/[\\/?*[\]:()]/g,"").slice(0,31))); XLSX.writeFile(wb,`${tit} ${mes?rep.mes:rep.dia}${practica?" practica":""}.xlsx`); });
}

/* ================= Inventario (solo Administrador) ================= */
let iQ="",iC="",iL="",iV="prod";
function pintaInv(){
  const p=el("panel-inventario"); if(!p||p.hidden) return; if(!esAdmin()){ p.innerHTML='<section class="step"><p>Solo un Administrador puede entrar aquí.</p></section>'; return; }
  const all=invL(), bajo=all.filter(d=>d.activo!==false&&d.llevaStock&&d.stock<=(d.minimo??2)), rev=all.filter(d=>d.revisar);
  p.innerHTML=`<div class="pv-nav" role="tablist">${[["prod","Productos"],["prom","Promociones y convenios"],["movs","Movimientos"]].map(([k,t])=>`<button type="button" role="tab" data-v="${k}" aria-selected="${iV===k}">${t}</button>`).join("")}</div>${!auto()?'<p class="msg info">Por ahora las existencias y precios llegan de optivalle con la sincronización. Lo que ajustes aquí se respeta mientras optivalle no cambie ese mismo dato.</p>':""}<div id="invC"></div>`;
  $$("[data-v]",p).forEach(b=>b.onclick=()=>{ iV=b.dataset.v; pintaInv(); }); const c=el("invC");
  if(iV==="movs"){ const l=movs.slice().sort((a,b)=>a.fecha<b.fecha?1:-1).slice(0,300); c.innerHTML=`<section class="step"><h2>Movimientos</h2>${l.length?`<div class="tablebox"><table><thead><tr><th>Fecha</th><th>SKU</th><th>Artículo</th><th>Tipo</th><th>Antes</th><th>Después</th><th>Referencia</th><th>Usuario</th></tr></thead><tbody>${l.map(m=>`<tr><td>${esc(fmtDMY(m.dia))} ${esc(hora(m.fecha))}</td><td>${esc(m.codigo||"")}</td><td>${esc(String(m.desc).slice(0,50))}</td><td>${esc(m.tipo)}</td><td>${m.tipo==="Precio"?$m(m.antes):m.antes}</td><td>${m.tipo==="Precio"?$m(m.despues):m.despues}</td><td>${esc(m.ref||"")}</td><td>${esc(m.por||"")}</td></tr>`).join("")}</tbody></table></div>`:'<p class="small muted">Aún no hay movimientos.</p>'}</section>`; return; }
  if(iV==="prom") return pProm(c);
  c.innerHTML=`<section class="step"><div class="stats"><span class="chip">${all.filter(d=>d.activo!==false).length} productos activos</span>${bajo.length?`<span class="chip warn">${bajo.length} con pocas existencias</span>`:""}${rev.length?`<span class="chip warn">${rev.length} nuevos por revisar</span>`:""}</div>
    <div class="toolbar"><input class="search" type="search" id="ivQ" value="${esc(iQ)}" placeholder="Descripción o SKU" aria-label="Buscar producto"><select id="ivC" aria-label="Categoría">${opt([["","Todas las categorías"],...CATS],iC)}</select><select id="ivL" aria-label="Lista">${opt([["","Todas las listas"],...Object.entries(LISTAS),["bajo","Pocas existencias"],["rev","Por revisar"],["ina","Ocultos"]],iL)}</select></div>
    <div class="row"><button class="btn sm" type="button" id="ivN">+ Agregar artículo</button><button class="btn ghost sm" type="button" id="ivX">Descargar Excel</button><button class="btn ghost sm" type="button" id="ivU">Cargar Excel</button><input type="file" id="ivF" accept=".xlsx,.xls,.csv" hidden><button class="btn ghost sm" type="button" id="ivP">Imprimir</button></div><div class="hist" id="ivR"></div></section>`;
  const fil=()=>{ const q=norm(iQ).split(" ").filter(Boolean); return all.filter(d=>iL==="ina"?d.activo===false:d.activo!==false).filter(d=>(!iC||d.cat===iC)&&(!iL||iL==="ina"||(iL==="bajo"?bajo.includes(d):iL==="rev"?d.revisar:d.lista===iL))).filter(d=>{ const t=norm((d.codigo||"")+" "+d.desc); return q.every(w=>t.includes(w)); }).sort((a,b)=>CATS.indexOf(a.cat)-CATS.indexOf(b.cat)||String(a.codigo||"~").localeCompare(String(b.codigo||"~"),"es",{numeric:true})); };
  const L=()=>{ const l=fil(); el("ivR").innerHTML=l.map(d=>`<div class="hitem"><div style="min-width:0"><div class="t">${esc(d.desc.slice(0,140))}</div><div class="s">${esc([d.codigo||"Sin SKU",d.cat,LISTAS[d.lista]||"",d.porPar?"Par o 1 unidad":""].filter(Boolean).join(" · "))}</div><div class="s"><b>${$m(d.precio)}</b>${d.precioConvenio!=null?` · convenio ${$m(d.precioConvenio)}`:""}${d.llevaStock?` · <span class="${bajo.includes(d)?"why":""}">${d.stock} en existencia</span>`:""}</div></div><button class="btn ghost sm" type="button" data-i="${esc(d.id)}">Editar</button></div>`).join("")||'<p class="small muted">Ningún producto coincide.</p>'; $$("[data-i]",el("ivR")).forEach(b=>b.onclick=()=>edita(b.dataset.i)); };
  el("ivQ").oninput=e=>{ iQ=e.target.value; L(); }; el("ivC").onchange=e=>{ iC=e.target.value; L(); }; el("ivL").onchange=e=>{ iL=e.target.value; L(); }; L(); el("ivN").onclick=()=>edita(null);
  el("ivP").onclick=()=>printDoc("Inventario",prTable([{l:"SKU",k:"codigo",w:"11%"},{l:"Descripción",k:"desc"},{l:"Categoría",k:"cat",w:"13%"},{l:"Lista",w:"15%",f:d=>esc(LISTAS[d.lista]||"")},{l:"Precio",w:"12%",f:d=>$m(d.precio)},{l:"Exist.",w:"8%",f:d=>d.llevaStock?String(d.stock):"—"}],fil()),{sub:`${fil().length} productos`});
  const H=["SKU","Categoría","Descripción","Lista","Precio","Precio convenio","Precio paquete","Existencias","Mínimo","Por par (sí/no)"];
  el("ivX").onclick=()=>{ const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([H,...fil().map(d=>[d.codigo||"",d.cat,d.desc,d.lista||"General",d.precio,d.precioConvenio??"",d.precioPaquete??"",d.llevaStock?d.stock:"",d.minimo??"",d.porPar?"sí":"no"])]),"Inventario"); XLSX.writeFile(wb,"Inventario Opticas del Valle.xlsx"); };
  el("ivU").onclick=()=>el("ivF").click(); el("ivF").onchange=e=>carga(e.target.files[0],H);
}
async function carga(f,H){
  if(!f) return; let filas; try{ const wb=XLSX.read(await f.arrayBuffer()); filas=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:""}); }catch(e){ aviso("No pude leer ese archivo.",true); return; }
  const por={}; invL().forEach(d=>{ if(d.codigo) por[String(d.codigo)]=d; }); const g=(r,k)=>String(r[k]??"").trim(), n=s=>s.replace(/[$,\s]/g,""), err=[], ok=[];
  filas.forEach((r,i)=>{ const sku=g(r,H[0]), y=por[sku], cat=CATS.find(c=>norm(c)===norm(g(r,H[1])))||(y&&y.cat), li=Object.keys(LISTAS).find(k=>norm(k)===norm(g(r,H[3]))||norm(LISTAS[k])===norm(g(r,H[3])))||(g(r,H[3])?null:(y&&y.lista)||"General"), desc=g(r,H[2])||(y&&y.desc); if(!sku&&!desc) return;
    const m=sku&&!y?`el SKU ${sku} no existe (déjalo vacío si es nuevo)`:!cat?"categoría desconocida":!desc?"falta la descripción":!li?"lista de precios desconocida":n(g(r,H[4]))===""||isNaN(n(g(r,H[4])))?"precio inválido":""; if(m){ err.push(`Fila ${i+2}: ${m}`); return; }
    const lleva=["Armazón","Accesorio","Estuche"].includes(cat); ok.push({id:y?y.id:"",cat,desc,lista:li,precio:n(g(r,H[4])),precioConvenio:n(g(r,H[5])),precioPaquete:n(g(r,H[6])),stock:lleva?n(g(r,H[7])):"",minimo:n(g(r,H[8])),porPar:/^s/i.test(g(r,H[9]))&&["Mica","Lente de contacto"].includes(cat),llevaStock:y?!!y.llevaStock:lleva,activo:y?y.activo!==false:true,motivo:"Carga de Excel"}); });
  el("ivF").value=""; if(!(await ask("Cargar inventario",`<p>${ok.filter(o=>!o.id).length} artículos nuevos y ${ok.filter(o=>o.id).length} por actualizar.</p>${err.length?`<p class="why">${err.length} filas no se cargarán:</p><ul>${err.slice(0,8).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}`,ok.length?"Cargar":"Entendido"))||!ok.length) return;
  let h=0; const mal=[]; for(const o of ok){ try{ await rpc("odv_inv_guardar",o); h++; }catch(e){ mal.push(o.desc.slice(0,40)+": "+e.message); } } aviso(`${h} artículos cargados${mal.length?`; ${mal.length} con error`:""}`,!!mal.length); if(mal.length) ask("No se cargaron",`<ul>${mal.slice(0,12).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`,"Entendido");
}
async function edita(id){
  const d=id?inv[id]:{cat:"Armazón",lista:"General",llevaStock:true,activo:true,precio:"",stock:0};
  const r=await ventana(id?"Editar artículo":"Agregar artículo",`<p class="small muted">SKU: <b>${id?esc(d.codigo||"—"):"se asigna solo al guardar"}</b></p><label>Descripción<textarea name="desc" rows="2" maxlength="300">${esc(d.desc||"")}</textarea></label><div class="pv-2"><label>Categoría<select name="cat">${opt(CATS,d.cat)}</select></label><label>Lista de precios<select name="lista">${opt(Object.entries(LISTAS),d.lista||"General")}</select></label></div>
    <div class="pv-2"><label>Precio<input name="precio" inputmode="decimal" value="${esc(d.precio)}"></label><label>Precio para convenios<input name="precioConvenio" inputmode="decimal" value="${esc(d.precioConvenio??"")}" placeholder="Igual al precio"></label></div><div class="pv-2" data-ar><label>Precio en paquete (Promo 1)<input name="precioPaquete" inputmode="decimal" value="${esc(d.precioPaquete??"")}"></label></div>
    <label class="pv-ch" data-pp><input type="checkbox" name="porPar" ${d.porPar?"checked":""}> Es un par: se puede vender 1 unidad a mitad de precio</label><label class="pv-ch"><input type="checkbox" name="llevaStock" ${d.llevaStock?"checked":""}> Controlar existencias</label><div class="pv-2" data-st><label>Existencias<input name="stock" inputmode="numeric" value="${esc(d.stock??0)}"></label><label>Avisar cuando queden<input name="minimo" inputmode="numeric" value="${esc(d.minimo??"")}" placeholder="2"></label></div><label data-st>Motivo del ajuste<input name="motivo" maxlength="200" placeholder="Ej. resurtido, conteo"></label><label class="pv-ch"><input type="checkbox" name="activo" ${d.activo!==false?"checked":""}> Disponible para vender</label>`,
    {al:v=>{ const q=n=>v.querySelector(`[name=${n}]`), f=()=>{ const c=q("cat").value; v.querySelector("[data-ar]").hidden=c!=="Armazón"; v.querySelector("[data-pp]").hidden=!["Mica","Lente de contacto"].includes(c); if(v.querySelector("[data-pp]").hidden) q("porPar").checked=false; $$("[data-st]",v).forEach(x=>x.hidden=!q("llevaStock").checked); }; q("cat").onchange=()=>{ if(!id){ q("llevaStock").checked=["Armazón","Accesorio","Estuche"].includes(q("cat").value); q("porPar").checked=q("cat").value==="Mica"; } f(); }; q("llevaStock").onchange=f; f(); },
     valida:v=>{ const l=s=>String(s).replace(/[$,\s]/g,""); return rpc("odv_inv_guardar",{...v,id:id||"",precio:l(v.precio),precioConvenio:l(v.precioConvenio),precioPaquete:v.cat==="Armazón"?l(v.precioPaquete):"",stock:v.llevaStock&&(!id||l(v.stock)!==String(d.stock??0))?l(v.stock):"",minimo:l(v.minimo)}); }});
  if(r){ const {id:i,...x}=r; inv[i]=x; aviso(id?"Artículo actualizado":`Artículo agregado con SKU ${x.codigo}`); pintaInv(); }
}
function pProm(c){
  const G={convenios:"Convenios",promos:"Promociones",cupones:"Cupones"}, val=e=>e.tipo==="pct"?e.valor+"%":e.tipo==="monto"?$m(e.valor):e.tipo==="paquete"?"Precio de paquete":e.tipo==="armazon"?"Armazón gratis":"";
  c.innerHTML=Object.entries(G).map(([k,t])=>`<section class="step"><div class="ag-top"><h2>${t}</h2><button class="btn sm" type="button" data-n="${k}">+ Agregar</button></div><div class="hist">${(cfg[k]||[]).map((e,i)=>`<div class="hitem"><div><div class="t">${esc(e.t)}</div><div class="s">${esc([val(e),e.forma?"solo con "+e.forma.toLowerCase():"",e.sinConvenio?"no se suma a precios de convenio":""].filter(Boolean).join(" · "))}</div></div><div class="row"><span class="chip ${e.activo===false?"bad":"ok"}">${e.activo===false?"Pausado":"Activo"}</span><button class="btn ghost sm" type="button" data-p="${k}|${i}">${e.activo===false?"Activar":"Pausar"}</button></div></div>`).join("")||'<p class="small muted">Ninguno.</p>'}</div></section>`).join("")+(auto()&&!notas.some(n=>n.estado!=="Cancelada")?'<section class="step"><h2>Deshacer el cambio</h2><p class="small">No hay notas reales activas. Puedes volver a usar optivalle como origen.</p><button class="btn danger sm" type="button" id="pvDes" style="align-self:flex-start">Volver a optivalle</button></section>':"");
  /* Se parte de lo que hay en la base en ese momento, para no pisar el cambio de origen ni otro ajuste */
  const g=async f=>{ try{ const s=await DB.doc("config/pos").get(), n=JSON.parse(JSON.stringify(s.data()||{})); f(n); await DB.doc("config/pos").set(n); cfg=n; aviso("Guardado"); pintaInv(); }catch(e){ aviso("No se pudo guardar.",true); } };
  $$("[data-p]",c).forEach(b=>b.onclick=()=>{ const [k,i]=b.dataset.p.split("|"), e=cfg[k][+i]; g(n=>{ const y=(n[k]||[]).find(z=>e.id?z.id===e.id:z.t===e.t); if(y) y.activo=y.activo===false; }); });
  $$("[data-n]",c).forEach(b=>b.onclick=async()=>{ const k=b.dataset.n; const v=await ventana("Agregar a "+G[k].toLowerCase(),`<label>Nombre<input name="t" maxlength="80"></label>${k==="convenios"?"":`<div class="pv-2"><label>Tipo<select name="tipo">${opt([["pct","Porcentaje"],["monto","Cantidad en pesos"]])}</select></label><label>Valor<input name="valor" inputmode="decimal"></label></div>`}${k==="promos"?`<label>Forma de pago<select name="forma">${opt([["","Cualquiera"],["Efectivo","Solo efectivo"],["Tarjeta","Solo tarjeta"]])}</select></label>`:""}`,
    {ok:"Agregar",valida:v=>{ if(v.t.length<3) throw new Error("Escribe el nombre."); if((cfg[k]||[]).some(e=>norm(e.t)===norm(v.t))) throw new Error("Ya existe."); if(k!=="convenios"&&(!(+v.valor>0)||(v.tipo==="pct"&&+v.valor>100))) throw new Error("Revisa el valor."); }}); if(!v) return; const e={t:v.t}; if(k!=="convenios"){ e.id="x"+Date.now().toString(36); e.tipo=v.tipo; e.valor=+v.valor; if(v.forma) e.forma=v.forma; } g(n=>{ n[k]=(n[k]||[]).concat([e]); }); });
  const u=el("pvDes"); if(u) u.onclick=async()=>{ if(await ask("¿Volver a usar optivalle?","<p>La sincronización volverá a traer pacientes, órdenes y existencias. La siguiente nota real hará otra vez el cambio.</p>","Volver a optivalle","Cancelar",true)) g(n=>{ ["autonomoDesde","autonomoDia","autonomoNota","autonomoPor"].forEach(q=>delete n[q]); }); };
}

/* ================= Dentro del expediente ================= */
function enExp(){
  const b=el("exFlujo"), x=A.expMap()[A.exCur()]; if(!b) return; if(!x){ b.innerHTML=""; return; }
  const ns=notas.filter(n=>n.expId===x.id), cs=citas.filter(c=>c.expId===x.id&&c.slot&&c.fecha>=hoy()).sort((p,q)=>p.slot<q.slot?-1:1), t=telOf(x);
  const otro=jefe()&&A.expList().find(y=>y.id!==x.id&&/^AV-/.test(x.folio||"")!==/^AV-/.test(y.folio||"")&&norm(y.nombre)===norm(x.nombre)&&(!t||!telOf(y)||telOf(y)===t));
  b.innerHTML=`<div class="row">${A.editaAgenda()?'<button class="btn ghost sm" type="button" data-f="cita">Agendar cita</button>':""}${vende()?'<button class="btn sm" type="button" data-f="pos">Cobrar en POS</button>':""}</div>${cs.length?`<p class="small">Próxima cita: <b>${esc(fmtDMY(cs[0].fecha))}, ${h12(cs[0].hora)}</b> · Consultorio ${cs[0].cons}</p>`:""}${otro?`<div class="msg info">Parece ser el mismo paciente que <b>${esc(otro.nombre)}</b> (${esc(otro.folio)}). <button class="btn sm" type="button" data-f="unir">Unir expedientes</button></div>`:""}${ns.length?`<span class="label">Notas de venta</span><div class="hist">${ns.map(n=>`<div class="hitem"><div><div class="t">${esc(n.folio)} · ${$m(n.total)}</div><div class="s">${esc(fmtDMY(n.fecha))}</div><div class="row">${chipE(n)}</div></div>${vende()?`<button class="btn ghost sm" type="button" data-nt="${esc(n.folio)}">Abrir</button>`:""}</div>`).join("")}</div>`:""}`;
  const on=(f,g)=>{ const q=b.querySelector(`[data-f="${f}"]`); if(q) q.onclick=g; }; on("cita",()=>nuevaCita({fecha:horario(hoy())?hoy():masDias(hoy(),1)},x)); on("pos",()=>{ const c=citas.find(q=>q.expId===x.id&&q.fecha===hoy()&&q.slot); venderA(x.id,c?c.id:null); });
  $$("[data-nt]",b).forEach(q=>q.onclick=()=>{ tocoModo=true; practica=false; vista="notas"; notaSel=q.dataset.nt; showTab("pos"); pintaPos(); });
  on("unir",async()=>{ const av=/^AV-/.test(x.folio||"")?x:otro, op=av===x?otro:x; if(!(await ask("¿Unir los expedientes?",`<p>Se conserva <b>${esc(op.nombre)}</b> (${esc(op.folio)}) con las citas, notas y recetas de ${esc(av.folio)}. El expediente ${esc(av.folio)} desaparece.</p>`,"Unir"))) return; try{ await rpc("odv_pos_unir",{de:av.id,a:op.id}); aviso("Expedientes unidos"); setTimeout(()=>openExp(op.id),800); }catch(e){ aviso(e.message,true); } });
}

/* ================= Arranque ================= */
const ocupado=()=>{ const a=document.activeElement; return a&&a.closest&&a.closest("#panel-pos,#panel-inventario")&&/INPUT|SELECT|TEXTAREA/.test(a.tagName); };
function pinta(q){ if(q==="agenda") pintaAgenda(); else if(q==="pos") pintaPos(); else if(q==="inventario") pintaInv(); }
/* Al llegar datos nuevos no se borra lo que alguien está escribiendo */
function llega(que){ const pos=el("panel-pos"), i=el("panel-inventario"); if(que==="citas") pintaAgenda(); if(pos&&!pos.hidden&&!ocupado()){ if(vista==="venta"){ if(que==="inv"||que==="cfg"){ if(!B.items.length&&!B.expId) pintaPos(); else { el("posC")._res&&el("posC")._res(); lineas(); } } } else if(que!=="citas"&&que!=="movs") pintaPos(); } if(i&&!i.hidden&&!ocupado()&&["inv","movs","cfg"].includes(que)) pintaInv(); enExp(); }
function inicia(){ if(listo) return; listo=true; const col=(n,f)=>DB.collection(n).limit(5000).onSnapshot(s=>f(s.docs.map(d=>({id:d.id,...d.data()}))),()=>{});
  DB.doc("config/pos").onSnapshot(s=>{ cfg=s.exists?s.data():{}; llega("cfg"); },()=>{});
  col("inventario",l=>{ inv=Object.fromEntries(l.map(({id,...d})=>[id,d])); llega("inv"); }); const ord=l=>l.sort((a,b)=>a.creado<b.creado?1:-1);
  col("notas",l=>{ notas=ord(l); llega("notas"); }); col("notasPrueba",l=>{ pruebas=ord(l); llega("notas"); }); col("citas",l=>{ citas=l; llega("citas"); }); col("movs",l=>{ movs=l; llega("movs"); });
  col("caja",l=>{ caja=Object.fromEntries(l.map(d=>[d.id,d])); llega("notas"); }); col("cajaPrueba",l=>{ cajaP=Object.fromEntries(l.map(d=>[d.id,d])); llega("notas"); }); }
return {inicia,pinta,enExp};
};
