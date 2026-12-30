/* Decoración de temporada: colores, animación y mensaje según la fecha (hora del centro de México).
   Para cambiar un mensaje edita t (título) y m (texto) en TEMAS. Para cambiar fechas edita calendario().
   El Administrador elige y aplica para todos los equipos (documento config/temporada); los demás solo lo ven. */
(()=>{
"use strict";
/* La página pública de citas usa solo la animación: sin letrero, sin menú, sin sonido y sin guardar ajustes */
const PUB=!!window.odvSoloAnimacion;
/* c: claro [acento, suave, fondo] y oscuro [acento, suave, fondo] · b: degradado del letrero · p: figuras · k: colores de las figuras */
const TEMAS={
  primavera:{n:"Primavera",t:"¡Llegó la primavera!",m:"Todo florece y se llena de color. Que hoy cada paciente salga viendo mejor.",
    c:["#99305f","#fbe6ee","#fbf5f7","#f29bbf","#43202f","#171014"],b:["#8a2c58","#b8507a"],p:["flor","petalo"],k:["#f7a8c4","#ffd1e0","#fff0b8","#d9b3f2"],esc:"jardin"},
  verano:{n:"Verano",t:"¡Bienvenido, verano!",m:"Días de mucho sol: buen momento para recordar la protección UV a nuestros pacientes.",
    c:["#8a5200","#fdf0d3","#fdf9f0","#f5bd55","#3d2d10","#16130c"],b:["#0d5c86","#1f7fa3"],p:["destello","solecito"],k:["#ffd34d","#ffb020","#ffe99a"],mov:"flota",esc:"sol"},
  otono:{n:"Otoño",t:"¡Llegó el otoño!",m:"Caen las hojas y cambian los colores. Que nadie se pierda ningún detalle.",
    c:["#96410f","#fae8dc","#faf6f2","#f0a26b","#432613","#17110d"],b:["#7a3410","#a85a1c"],p:["hoja"],k:["#d9772b","#c2491d","#e8a93a","#9c5a22"],esc:"bosque"},
  invierno:{n:"Invierno",t:"¡Bienvenido, invierno!",m:"Afuera hace frío, aquí la atención es cálida. Gracias por cuidar la vista de nuestros pacientes.",
    c:["#1f5c94","#e0edf8","#f1f6fb","#85bdec","#1a334a","#0c151e"],b:["#173f69","#3a76a8"],p:["copo","nieve","nieve"],k:["#ffffff","#dcefff","#bfe0fa"],esc:"nevado"},

  finanio:{n:"Fin de año",t:"¡Gracias por este gran año!",m:"Cerramos el año agradecidos con cada paciente y con todo el equipo de Ópticas del Valle.",
    c:["#5b3f9e","#ece6f9","#f7f5fc","#c0a8f5","#30254e","#120f1c"],b:["#1d1a4a","#4a3488"],p:["confeti","destello"],k:["#ffd34d","#f4f0ff","#c9a6ff","#7fd0ff"],esc:"fuegos"},
  anionuevo:{n:"Año Nuevo",t:"¡Feliz Año Nuevo!",m:"Que este año venga lleno de salud, buenos momentos y una visión muy clara.",
    c:["#5b3f9e","#ece6f9","#f7f5fc","#ffd36b","#3b3015","#12100f"],b:["#14163f","#3b2f7d"],p:["confeti","destello"],k:["#ffd34d","#ffffff","#ff8fb0","#7fd0ff"],esc:"fuegos"},
  reyes:{n:"Día de Reyes",t:"¡Feliz Día de Reyes!",m:"Que Melchor, Gaspar y Baltasar te traigan salud y alegría. ¿A quién le tocó el muñequito?",
    c:["#6b3fa0","#efe6f9","#f8f5fc","#c8a6f2","#35234c","#130f1a"],b:["#231a57","#5a3594"],p:["estrella","destello"],k:["#ffd34d","#fff3c2","#e6c8ff"],mov:"flota",esc:"reyes"},
  candelaria:{n:"Día de la Candelaria",t:"¡Feliz Día de la Candelaria!",m:"Hoy tocan los tamales. ¡Buen provecho a todo el equipo!",
    c:["#8d4a10","#faecd9","#fbf7f1","#f0b070","#412b14","#17120c"],b:["#6e3511","#a5672a"],p:["destello","flor"],k:["#ffd98a","#ffb45e","#fff2cc"],mov:"flota",esc:"velas"},
  constitucion:{n:"Día de la Constitución",t:"Día de la Constitución Mexicana",m:"5 de febrero: conmemoramos la Constitución de 1917.",
    c:["#1b6b46","#e0f1e8","#f4f9f6","#79cfa3","#17352a","#0d1613"],b:["#0f5236","#2b8259"],p:["confeti"],k:["#2f9e67","#ffffff","#e2504c"],esc:"patria"},
  amor:{n:"Amor y Amistad",t:"¡Feliz Día del Amor y la Amistad!",m:"Hay cariños que se notan en la mirada. Gracias por poner el corazón en cada atención.",
    c:["#a32468","#fce4ef","#fdf5f9","#f58fc0","#471d34","#180f14"],b:["#8a1c54","#c4447f"],p:["corazon"],k:["#ff8fb8","#ffc2d8","#ff5c93"],mov:"sube",esc:"corazones"},
  bandera:{n:"Día de la Bandera",t:"¡Feliz Día de la Bandera!",m:"24 de febrero: verde, blanco y rojo con mucho orgullo.",
    c:["#1b6b46","#e0f1e8","#f4f9f6","#79cfa3","#17352a","#0d1613"],b:["#0f5236","#2b8259"],p:["confeti"],k:["#2f9e67","#ffffff","#e2504c"],esc:"patria"},
  mujer:{n:"Día de la Mujer",t:"8 de marzo, Día Internacional de la Mujer",m:"Reconocemos a las mujeres de nuestro equipo y a nuestras pacientes. Por un trato con respeto e igualdad todos los días.",
    c:["#6d3a9c","#efe5f8","#f8f5fb","#c9a2ee","#36234a","#130f18"],b:["#51277a","#8450b0"],p:["petalo"],k:["#c79bea","#e3cbf6","#a873d6"],esc:"jacaranda"},
  juarez:{n:"Natalicio de Benito Juárez",t:"Natalicio de Benito Juárez",m:"21 de marzo: recordamos a Juárez y celebramos el inicio de la primavera.",
    c:["#1b6b46","#e0f1e8","#f4f9f6","#79cfa3","#17352a","#0d1613"],b:["#0f5236","#2b8259"],p:["confeti","flor"],k:["#2f9e67","#ffffff","#e2504c"],esc:"patria"},
  optometria:{n:"Día de la Optometría",t:"¡Feliz Día Mundial de la Optometría!",m:"Gracias a nuestros optometristas por ayudar a Puebla a ver mejor.",
    c:["#0f6373","#dcf0f3","#f2f8f9","#74cbdc","#15353d","#0c1618"],b:["#0b4a5c","#1f7f8f"],p:["lentes","destello"],k:["#bdeef5","#ffffff","#7fd6e6"],mov:"sube",esc:"lentes"},
  santa:{n:"Semana Santa",t:"Buena Semana Santa",m:"Que sean días de descanso, paz y tiempo en familia.",
    c:["#6d3a9c","#efe5f8","#f8f5fb","#c9a2ee","#36234a","#130f18"],b:["#4b2a75","#7f5aa8"],p:["petalo"],k:["#d9c0ee","#ffffff","#c79bea"],esc:"jacaranda"},
  pascua:{n:"Domingo de Pascua",t:"¡Felices Pascuas!",m:"Que sea un domingo lleno de luz, alegría y familia.",
    c:["#28703f","#e2f2e6","#f5faf6","#8fd3a3","#1c3725","#0e1610"],b:["#2a6b45","#417f4a"],p:["flor","petalo"],k:["#ffe28a","#ffc4dc","#ffffff","#cdb6f2"],esc:"jardin"},
  nino:{n:"Día del Niño",t:"¡Feliz Día de la Niña y el Niño!",m:"Que nunca nos falte la curiosidad con la que ven el mundo los más pequeños.",
    c:["#0b628f","#dff0f9","#f2f8fc","#74c5ef","#15374a","#0c161c"],b:["#0b5a8a","#1f78a8"],p:["globo"],k:["#ff6b6b","#ffd34d","#5fd38d","#ff9ecb","#b79bff"],mov:"sube",esc:"globos"},
  trabajo:{n:"Día del Trabajo",t:"¡Feliz Día del Trabajo!",m:"Gracias a todo el equipo: su esfuerzo se nota en cada paciente bien atendido.",
    c:["#1f5c94","#e0edf8","#f1f6fb","#85bdec","#1a334a","#0c151e"],b:["#1a4570","#3b739f"],p:["confeti"],k:["#ffd34d","#ffffff","#8cc8f5"],esc:"guirnalda"},
  puebla:{n:"Batalla de Puebla",t:"¡Viva Puebla! 5 de Mayo",m:"Hoy celebramos la Batalla de Puebla de 1862 con todo el orgullo poblano.",
    c:["#1b6b46","#e0f1e8","#f4f9f6","#79cfa3","#17352a","#0d1613"],b:["#0f5236","#2b8259"],p:["confeti","destello"],k:["#2f9e67","#ffffff","#e2504c","#ffd34d"],esc:"patria"},
  madres:{n:"Día de las Madres",t:"¡Feliz Día de las Madres!",m:"Gracias a las mamás del equipo y a todas nuestras pacientes que ven por los demás.",
    c:["#a32468","#fce4ef","#fdf5f9","#f58fc0","#471d34","#180f14"],b:["#93305f","#b34a79"],p:["flor","corazon"],k:["#ffb3cf","#ffe0ea","#ff7fae","#fff0b8"],esc:"jardin"},
  maestro:{n:"Día del Maestro",t:"¡Feliz Día del Maestro!",m:"Gracias a quienes nos enseñaron a ver más lejos.",
    c:["#28703f","#e2f2e6","#f5faf6","#8fd3a3","#1c3725","#0e1610"],b:["#1f5a38","#3f8457"],p:["lapiz","estrella"],k:["#ffd34d","#ffffff","#ff9d6b"],esc:"pizarron"},
  padre:{n:"Día del Padre",t:"¡Feliz Día del Padre!",m:"Un abrazo a los papás del equipo y a los que nos visitan. ¡Que lo disfruten!",
    c:["#1f5c94","#e0edf8","#f1f6fb","#85bdec","#1a334a","#0c151e"],b:["#173f69","#336f9e"],p:["estrella","destello"],k:["#ffd34d","#ffffff","#8cc8f5"],mov:"flota",esc:"guirnalda"},
  clases:{n:"Regreso a clases",t:"¡Regreso a clases!",m:"Ver bien el pizarrón ayuda a aprender mejor: invita a los papás a revisar la vista de sus hijos.",
    c:["#28703f","#e2f2e6","#f5faf6","#8fd3a3","#1c3725","#0e1610"],b:["#1f5a38","#3f8457"],p:["lapiz","estrella"],k:["#ffd34d","#ff9d6b","#8cc8f5","#ffffff"],esc:"pizarron"},
  patrias:{n:"Fiestas Patrias",t:"¡Viva México!",m:"Celebramos la Independencia con orgullo. ¡Felices Fiestas Patrias a todo el equipo!",
    c:["#1b6b46","#e0f1e8","#f4f9f6","#79cfa3","#17352a","#0d1613"],b:["#0c4a30","#267a52"],p:["confeti","destello"],k:["#2f9e67","#ffffff","#e2504c"],esc:"patriaFuegos"},
  vista:{n:"Día Mundial de la Vista",t:"¡Hoy es el Día Mundial de la Vista!",m:"Nuestro día. Recuérdale a cada paciente su examen visual anual.",
    c:["#0f6373","#dcf0f3","#f2f8f9","#74cbdc","#15353d","#0c1618"],b:["#0b4a5c","#1f7f8f"],p:["lentes","destello"],k:["#bdeef5","#ffffff","#7fd6e6"],mov:"sube",esc:"lentes"},
  halloween:{n:"Halloween",t:"¡Feliz Halloween!",m:"Que lo único borroso hoy sean los fantasmas.",
    c:["#8f4300","#fbe9d8","#faf6f2","#ff9d47","#412611","#120e14"],b:["#26163f","#59306b"],p:["murcielago"],k:["#120a1c","#2d1a45","#ff9d47"],mov:"vuela",esc:"noche"},
  muertos:{n:"Día de Muertos",t:"Día de Muertos",m:"Entre velas y cempasúchil recordamos con cariño a quienes siguen con nosotros.",
    c:["#96410f","#fbe8d8","#fbf6f1","#ffa24d","#432613","#150e14"],b:["#3a1650","#7a2f6b"],p:["cempa","petalo"],k:["#ff9a1f","#ffb83d","#f57c00"],esc:"ofrenda"},
  buenfin:{n:"El Buen Fin",t:"¡Llegó El Buen Fin!",m:"Es momento de avisar a los pacientes. Revisa la campaña de Buen Fin en Mensajes.",
    c:["#a32440","#fce5e9","#fcf6f7","#ff9aac","#451c25","#170f11"],b:["#8c1832","#c43f52"],p:["etiqueta","confeti"],k:["#ffd34d","#ffffff","#ffb3bd"],esc:"guirnalda"},
  revolucion:{n:"Revolución Mexicana",t:"Aniversario de la Revolución Mexicana",m:"20 de noviembre: recordamos el inicio de la Revolución de 1910.",
    c:["#1b6b46","#e0f1e8","#f4f9f6","#79cfa3","#17352a","#0d1613"],b:["#0f5236","#2b8259"],p:["confeti"],k:["#2f9e67","#ffffff","#e2504c"],esc:"patria"},
  guadalupe:{n:"Virgen de Guadalupe",t:"12 de diciembre, Día de la Virgen de Guadalupe",m:"Un día de tradición, de fe y de familia para millones de mexicanos.",
    c:["#0f6373","#dcf0f3","#f2f8f9","#74cbdc","#15353d","#0c1618"],b:["#0c4c5c","#247a82"],p:["petalo","estrella"],k:["#ff8fa6","#ffd34d","#ffc2cf"],esc:"velas"},
  posadas:{n:"Posadas",t:"¡Felices posadas!",m:"Tiempo de piñata, ponche y buena compañía. ¡Que las disfruten!",
    c:["#a32468","#fce4ef","#fdf5f9","#f58fc0","#471d34","#180f14"],b:["#46185f","#9c2f78"],p:["confeti","estrella"],k:["#ffd34d","#ff7fae","#7fd0ff","#8fe3a5"],esc:"pinata"},
  navidad:{n:"Navidad",t:"¡Feliz Navidad!",m:"Que no falten la salud, la paz y la familia. Es el deseo de Ópticas del Valle para ti.",
    c:["#1b6b46","#e0f1e8","#f4f9f6","#79cfa3","#17352a","#0d1613"],b:["#0d3f2c","#1f6b48"],p:["copo","nieve","nieve"],k:["#ffffff","#e8f5ff","#d3e9fb"],esc:"navidad"}
};

/* ===== Calendario ===== */
const dia=(y,m,d)=>Date.UTC(y,m-1,d)/864e5;
const dsem=n=>new Date(n*864e5).getUTCDay();
const nEsimo=(y,m,ds,n)=>{ const a=dia(y,m,1); return a+((ds-dsem(a)+7)%7)+(n-1)*7; };
function pascua(y){ const a=y%19,b=Math.floor(y/100),c=y%100,d=b>>2,e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451); return dia(y,Math.floor((h+l-7*m+114)/31),(h+l-7*m+114)%31+1); }
/* El primero que coincide gana; las estaciones van al final */
function calendario(y){
  const D=(m,d)=>dia(y,m,d), P=pascua(y), bf=nEsimo(y,11,1,3), pa=nEsimo(y,6,0,3), vi=nEsimo(y,10,4,2);
  return [
    ["anionuevo",D(1,1),D(1,2)],["reyes",D(1,5),D(1,6)],["candelaria",D(2,2),D(2,2)],["constitucion",D(2,5),D(2,5)],
    ["amor",D(2,12),D(2,14)],["bandera",D(2,24),D(2,24)],["mujer",D(3,8),D(3,8)],["pascua",P,P],
    ["juarez",D(3,21),D(3,21)],["optometria",D(3,23),D(3,23)],["nino",D(4,29),D(4,30)],["santa",P-7,P-1],
    ["trabajo",D(5,1),D(5,1)],["puebla",D(5,5),D(5,5)],["madres",D(5,8),D(5,10)],["maestro",D(5,15),D(5,15)],
    ["padre",pa-2,pa],["clases",D(8,17),D(8,31)],["patrias",D(9,13),D(9,16)],["vista",vi,vi],
    ["halloween",D(10,30),D(10,31)],["muertos",D(11,1),D(11,2)],["revolucion",D(11,20),D(11,20)],["buenfin",bf-3,bf],
    ["guadalupe",D(12,12),D(12,12)],["posadas",D(12,16),D(12,23)],["navidad",D(12,24),D(12,26)],["finanio",D(12,27),D(12,31)],
    ["invierno",D(1,1),D(3,19)],["primavera",D(3,20),D(6,20)],["verano",D(6,21),D(9,21)],["otono",D(9,22),D(12,20)],["invierno",D(12,21),D(12,31)]
  ];
}
function temaDe(y,m,d){ const n=dia(y,m,d); return calendario(y).find(r=>n>=r[1]&&n<=r[2])[0]; }
function hoy(){
  try{ const s=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Mexico_City",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date()).split("-").map(Number); if(s.length===3&&s.every(Boolean)) return s; }catch(e){}
  const f=new Date(); return [f.getFullYear(),f.getMonth()+1,f.getDate()];
}
const lee=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } };
const pon=(k,v)=>{ if(PUB) return; try{ localStorage.setItem(k,v); }catch(e){} };

/* ===== Colores ===== */
const estilo=document.createElement("style"); estilo.id="estColores";
function pintaColores(T){
  const [a,s,f,oa,os,of]=T.c, osc=`--accent:${oa};--accent-soft:${os};--bg:${of}`;
  estilo.textContent=`:root{--accent:${a};--accent-soft:${s};--bg:${f}}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){${osc}}}
:root[data-theme="dark"]{${osc}}
#estLetrero{background:linear-gradient(100deg,${T.b[0]},${T.b[1]})}
.appbar::after{background:linear-gradient(90deg,${T.b[0]},${T.k[0]},${T.b[1]})}`;
  const mt=document.querySelector('meta[name="theme-color"]'); if(mt) mt.content=T.b[0];
}
const base=document.createElement("style");
base.textContent=`#estFondo{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:15}
#estLetrero{position:relative;overflow:hidden;border-radius:var(--r);color:#fff;min-height:124px;display:flex;align-items:center;flex:none}
#estLetrero canvas{position:absolute;inset:0;width:100%;height:100%}
#estLetrero .tx{position:relative;padding:18px 52px 18px 20px;max-width:min(66%,560px);display:flex;flex-direction:column;gap:6px;text-shadow:0 1px 3px rgba(0,0,0,.45)}
#estLetrero h2{font-size:1.4rem;line-height:1.15;color:#fff}
#estLetrero p{font-size:.95rem;line-height:1.4}
#estLetrero button{position:absolute;top:4px;right:4px;width:40px;height:40px;border:0;border-radius:50%;background:rgba(0,0,0,.35);color:#fff;font-size:1.2rem;line-height:1;cursor:pointer}
#estLetrero button:focus-visible{outline:3px solid #fff;outline-offset:-3px}
.appbar::after{content:"";position:absolute;left:0;right:0;bottom:-3px;height:3px;pointer-events:none}
.menu{max-height:calc(100dvh - 90px);overflow-y:auto}
#estMenu select{width:100%}
#userMenu{max-height:calc(100vh - 80px);max-height:calc(100dvh - 80px);overflow-y:auto}
#volMenu .fila{display:flex;align-items:center;gap:8px}
#volMenu .fila button{flex:none;width:44px;height:44px;padding:0;font-size:1.3rem;line-height:1}
#volMenu input{flex:1;min-width:0;width:auto;height:44px;margin:0;padding:0;accent-color:var(--accent)}
#volMenu.mudo input{opacity:.45}
#volMenu .cab{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
#volMenu output{font-weight:700;font-size:.85rem}
@media (max-width:720px){#estLetrero .tx{max-width:74%;padding:14px 6px 14px 16px}#estLetrero h2{font-size:1.2rem}#estLetrero p{font-size:.88rem}}
@media print{#estFondo,#estLetrero,.appbar::after{display:none!important}}`;
document.head.append(base,estilo);

/* ===== Figuras (se dibujan una vez y se reutilizan). Caja de -1 a 1 ===== */
const TAU=Math.PI*2;
const circ=(g,x,y,r)=>{ g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); };
const F={
  nieve(g){ circ(g,0,0,.38); },
  copo(g,k){ g.strokeStyle=k; g.lineWidth=.13; g.lineCap="round"; for(let i=0;i<6;i++){ g.save(); g.rotate(i*TAU/6); g.beginPath(); g.moveTo(0,0); g.lineTo(0,-.9); g.moveTo(0,-.5); g.lineTo(.24,-.74); g.moveTo(0,-.5); g.lineTo(-.24,-.74); g.stroke(); g.restore(); } },
  hoja(g){ g.beginPath(); g.moveTo(0,-.95); g.bezierCurveTo(.75,-.5,.65,.35,0,.7); g.bezierCurveTo(-.65,.35,-.75,-.5,0,-.95); g.fill(); g.strokeStyle="rgba(70,30,5,.45)"; g.lineWidth=.07; g.beginPath(); g.moveTo(0,-.75); g.lineTo(0,.97); for(const y of [-.35,0,.3]){ g.moveTo(0,y+.12); g.lineTo(.36,y-.12); g.moveTo(0,y+.12); g.lineTo(-.36,y-.12); } g.stroke(); },
  petalo(g){ g.beginPath(); g.moveTo(0,.8); g.bezierCurveTo(.8,.2,.55,-.8,0,-.6); g.bezierCurveTo(-.55,-.8,-.8,.2,0,.8); g.fill(); },
  flor(g){ for(let i=0;i<5;i++){ g.save(); g.rotate(i*TAU/5); g.beginPath(); g.ellipse(0,-.52,.32,.42,0,0,TAU); g.fill(); g.restore(); } g.fillStyle="#f2b632"; circ(g,0,0,.24); },
  cempa(g){ for(const [n,r,w] of [[12,.68,.26],[9,.42,.23],[5,.18,.19]]){ for(let i=0;i<n;i++){ g.save(); g.rotate(i*TAU/n+r); circ(g,0,-r,w); g.restore(); } g.fillStyle=r>.5?"#ffc24a":"#e86f00"; } },
  corazon(g){ g.beginPath(); g.moveTo(0,.85); g.bezierCurveTo(-1.3,-.1,-.7,-1.05,0,-.4); g.bezierCurveTo(.7,-1.05,1.3,-.1,0,.85); g.fill(); },
  confeti(g){ g.fillRect(-.42,-.25,.84,.5); },
  estrella(g){ g.beginPath(); for(let i=0;i<10;i++){ const r=i%2?.4:.95,a=i*TAU/10-TAU/4; g.lineTo(Math.cos(a)*r,Math.sin(a)*r); } g.fill(); },
  destello(g){ g.beginPath(); for(let i=0;i<8;i++){ const r=i%2?.16:.85,a=i*TAU/8; g.lineTo(Math.cos(a)*r,Math.sin(a)*r); } g.fill(); },
  solecito(g,k){ circ(g,0,0,.42); g.strokeStyle=k; g.lineWidth=.13; g.lineCap="round"; g.beginPath(); for(let i=0;i<8;i++){ const a=i*TAU/8; g.moveTo(Math.cos(a)*.6,Math.sin(a)*.6); g.lineTo(Math.cos(a)*.88,Math.sin(a)*.88); } g.stroke(); },
  globo(g,k){ g.beginPath(); g.ellipse(0,-.35,.46,.56,0,0,TAU); g.fill(); g.beginPath(); g.moveTo(-.1,.3); g.lineTo(.1,.3); g.lineTo(0,.16); g.fill(); g.strokeStyle="rgba(130,140,150,.8)"; g.lineWidth=.04; g.beginPath(); g.moveTo(0,.3); g.bezierCurveTo(.14,.5,-.14,.7,0,.96); g.stroke(); g.fillStyle="rgba(255,255,255,.45)"; g.beginPath(); g.ellipse(-.17,-.55,.09,.16,.4,0,TAU); g.fill(); },
  lapiz(g){ g.fillRect(-.16,-.6,.32,1.05); g.fillStyle="#f3d3a6"; g.beginPath(); g.moveTo(-.16,.45); g.lineTo(.16,.45); g.lineTo(0,.9); g.fill(); g.fillStyle="#333"; g.beginPath(); g.moveTo(-.05,.76); g.lineTo(.05,.76); g.lineTo(0,.9); g.fill(); g.fillStyle="#e58a9b"; g.fillRect(-.16,-.85,.32,.25); },
  lentes(g,k){ g.strokeStyle=k; g.lineWidth=.13; g.lineCap="round"; g.beginPath(); g.arc(-.47,0,.33,0,TAU); g.moveTo(.8,0); g.arc(.47,0,.33,0,TAU); g.moveTo(-.14,-.04); g.quadraticCurveTo(0,-.18,.14,-.04); g.stroke(); g.globalAlpha=.25; circ(g,-.47,0,.33); circ(g,.47,0,.33); },
  murcielago(g){ g.beginPath(); g.moveTo(0,-.18); g.lineTo(.1,-.34); g.lineTo(.16,-.12); g.quadraticCurveTo(.5,-.5,.98,-.25); g.quadraticCurveTo(.72,-.05,.7,.2); g.quadraticCurveTo(.5,.02,.38,.24); g.quadraticCurveTo(.2,.1,0,.42); g.quadraticCurveTo(-.2,.1,-.38,.24); g.quadraticCurveTo(-.5,.02,-.7,.2); g.quadraticCurveTo(-.72,-.05,-.98,-.25); g.quadraticCurveTo(-.5,-.5,-.16,-.12); g.lineTo(-.1,-.34); g.fill(); },
  etiqueta(g){ g.beginPath(); g.moveTo(-.85,0); g.lineTo(-.4,-.45); g.lineTo(.85,-.45); g.lineTo(.85,.45); g.lineTo(-.4,.45); g.fill(); g.fillStyle="#8c1832"; circ(g,-.45,0,.11); g.font="bold .75px sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.save(); g.translate(.22,.02); g.scale(.01,.01); g.font="bold 75px sans-serif"; g.fillText("%",0,0); g.restore(); }
};
const cacheS={};
function sprite(tipo,k,borde){
  const id=tipo+k+borde; if(cacheS[id]) return cacheS[id];
  const N=96,cv=document.createElement("canvas"); cv.width=cv.height=N; const g=cv.getContext("2d");
  g.translate(N/2,N/2); g.scale(N/2*.92,N/2*.92); g.fillStyle=k;
  if(borde){ g.shadowColor="rgba(20,50,80,.55)"; g.shadowBlur=5; }
  F[tipo](g,k); return cacheS[id]=cv;
}
const TAM={nieve:8,copo:13,hoja:12,petalo:10,flor:11,cempa:12,corazon:10,confeti:9,estrella:10,destello:10,solecito:12,globo:24,lapiz:15,lentes:17,murcielago:17,etiqueta:13};

/* ===== Escenas del letrero ===== */
const az=(i,s=1)=>{ const x=Math.sin(i*127.1+s*311.7)*43758.5453; return x-Math.floor(x); };
function dib(g,t,k,x,y,r,rot=0){ g.save(); g.translate(x,y); g.rotate(rot); g.drawImage(sprite(t,k,false),-r,-r,r*2,r*2); g.restore(); }
function colina(g,w,h,y,amp,fase,k){ g.fillStyle=k; g.beginPath(); g.moveTo(0,h); for(let x=0;x<=w+12;x+=12) g.lineTo(x,y+Math.sin(x/w*5+fase)*amp-(x/w)*amp*1.4); g.lineTo(w,h); g.fill(); }
function pino(g,x,y,a,k,nieve){ g.fillStyle="#5b3a22"; g.fillRect(x-a*.05,y-a*.12,a*.1,a*.14); for(let i=0;i<3;i++){ const b=y-a*(.1+i*.25),an=a*(.34-i*.08); g.fillStyle=k; g.beginPath(); g.moveTo(x-an,b); g.lineTo(x+an,b); g.lineTo(x,b-a*.4); g.fill(); if(nieve){ g.fillStyle="rgba(255,255,255,.85)"; g.beginPath(); g.moveTo(x-an*.35,b-a*.26); g.lineTo(x+an*.35,b-a*.26); g.lineTo(x,b-a*.4); g.fill(); } } }
function flores(g,w,h,t,ks,tipo="flor"){ const n=Math.max(7,Math.round(w/60)); for(let i=0;i<n;i++){ const x=w*(.42+.58*(i+.3)/n),al=h*(.24+.34*az(i)),v=Math.sin(t*1.3+i)*4; g.strokeStyle="#2f7d46"; g.lineWidth=2.5; g.beginPath(); g.moveTo(x,h); g.quadraticCurveTo(x,h-al*.6,x+v,h-al); g.stroke(); dib(g,tipo,ks[i%ks.length],x+v,h-al,9+7*az(i,2),v*.05); } }
function guirnalda(g,w,t,ks){ const n=Math.ceil(w/46); g.strokeStyle="rgba(255,255,255,.6)"; g.lineWidth=1.5; const Y=x=>4+Math.sin((x/w)*Math.PI*3)**2*8; g.beginPath(); for(let x=0;x<=w;x+=8) g.lineTo(x,Y(x)); g.stroke();
  for(let i=0;i<n;i++){ const x=i*46+6,y=Y(x+17); g.save(); g.translate(x+17,y); g.rotate(Math.sin(t*1.6+i*.8)*.07); g.fillStyle=ks[i%ks.length]; g.beginPath(); g.moveTo(-17,0); g.lineTo(17,0); g.lineTo(17,20); for(let j=0;j<4;j++){ const a=17-j*8.5; g.lineTo(a-4.25,26); g.lineTo(a-8.5,20); } g.fill(); g.globalCompositeOperation="destination-out"; circ(g,0,10,3.4); circ(g,-9,10,2); circ(g,9,10,2); g.restore(); } }
function fuegos(g,w,h,t,ks){ for(let i=0;i<4;i++){ const per=3.2,f=t/per+i*.27,c=Math.floor(f),u=f-c; const x=w*(.45+.5*az(c+i*9,3)),y=h*(.2+.35*az(c+i*9,5)),k=ks[(c+i)%ks.length];
    if(u<.22){ g.fillStyle=k; g.globalAlpha=.9; circ(g,x,h-(h-y)*(u/.22),1.8); }
    else { const v=(u-.22)/.78,r=Math.min(h*.42,56)*(1-(1-v)**3); g.globalAlpha=(1-v)**1.2; g.strokeStyle=k; g.lineWidth=2; g.lineCap="round"; g.beginPath(); for(let j=0;j<16;j++){ const a=j*TAU/16,z=v*v*10; g.moveTo(x+Math.cos(a)*r*.72,y+Math.sin(a)*r*.72+z); g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r+z); } g.stroke(); } g.globalAlpha=1; } }
function vela(g,x,y,a,t,i){ g.fillStyle="#fbf1dc"; g.fillRect(x-5,y-a,10,a); const f=1+Math.sin(t*7+i*2)*.12; const gr=g.createRadialGradient(x,y-a-8,1,x,y-a-8,26); gr.addColorStop(0,"rgba(255,205,100,.6)"); gr.addColorStop(1,"rgba(255,205,100,0)"); g.fillStyle=gr; circ(g,x,y-a-8,26); g.fillStyle="#ffc233"; g.beginPath(); g.moveTo(x,y-a-18*f); g.quadraticCurveTo(x+7,y-a-5,x,y-a-1); g.quadraticCurveTo(x-7,y-a-5,x,y-a-18*f); g.fill(); }
const PATRIA=["#2f9e67","#ffffff","#e2504c"], FIESTA=["#ffd34d","#ff7fae","#7fd0ff","#8fe3a5","#ff9d6b"];
const ESC={
  jardin(g,w,h,t,T){ colina(g,w,h,h*.92,6,1,"#3c8a52"); flores(g,w,h,t,T.k); },
  jacaranda(g,w,h,t,T){ const x=w*.86; colina(g,w,h,h*.95,5,1,"rgba(40,20,60,.45)"); g.strokeStyle="#3b2450"; g.lineCap="round"; for(const [a,b,l] of [[0,-.5,9],[-34,-.68,5],[34,-.7,5]]){ g.lineWidth=l; g.beginPath(); g.moveTo(x,h); g.quadraticCurveTo(x,h*.65,x+a,h*(1+b)); g.stroke(); } for(let i=0;i<34;i++){ g.fillStyle=T.k[i%T.k.length]; g.globalAlpha=.9; circ(g,x+(az(i)-.5)*118+Math.sin(t+i)*1.5,h*(.12+.36*az(i,2)),7+6*az(i,3)); } g.globalAlpha=1; },
  sol(g,w,h,t){ const x=w*.86,y=h*.42,r=Math.min(h*.23,34); g.save(); g.translate(x,y); g.rotate(t*.18); g.fillStyle="#ffd34d"; for(let i=0;i<12;i++){ g.rotate(TAU/12); const l=r*(1.62+.14*Math.sin(t*2+i*2)); g.beginPath(); g.moveTo(-r*.17,-r*1.16); g.lineTo(r*.17,-r*1.16); g.lineTo(0,-l); g.fill(); } g.restore(); g.fillStyle="#ffc021"; circ(g,x,y,r); g.fillStyle="#17384a"; g.beginPath(); g.roundRect(x-r*.68,y-r*.28,r*.6,r*.42,r*.16); g.roundRect(x+r*.08,y-r*.28,r*.6,r*.42,r*.16); g.rect(x-r*.12,y-r*.24,r*.24,r*.08); g.fill(); g.strokeStyle="#17384a"; g.lineWidth=2; g.beginPath(); g.arc(x,y+r*.2,r*.34,.3,Math.PI-.3); g.stroke();
    for(let j=0;j<2;j++){ g.fillStyle=j?"rgba(255,255,255,.28)":"rgba(255,255,255,.16)"; g.beginPath(); g.moveTo(0,h); for(let a=0;a<=w+10;a+=10) g.lineTo(a,h-10+j*5+Math.sin(a/38+t*(1.1+j*.5)+j)*4); g.lineTo(w,h); g.fill(); } },
  bosque(g,w,h,t){ colina(g,w,h,h*.93,7,.6,"#5e2a0e"); const n=5; for(let i=0;i<n;i++){ const x=w*(.6+.38*i/(n-1)),a=h*(.44+.2*az(i,4)),v=Math.sin(t*.9+i)*2; g.fillStyle="#4a2412"; g.fillRect(x-3,h-a*.6,6,a*.6); for(let j=0;j<6;j++){ g.fillStyle=["#d9772b","#e8a93a","#c2491d"][(i+j)%3]; circ(g,x+v+(az(i*7+j)-.5)*30,h-a*(.62+.36*az(i*7+j,2)),11); } } },
  nevado(g,w,h){ g.fillStyle="rgba(255,255,255,.9)"; circ(g,w*.78,h*.24,11); colina(g,w,h,h*.84,10,2.2,"#a9cbe6"); for(let i=0;i<5;i++) pino(g,w*(.6+.09*i),h*(.93-.03*(i%2)),h*(.42+.16*az(i,6)),"#1f5b4e",true); colina(g,w,h,h*.96,6,.4,"#eef6fd"); },
  fuegos(g,w,h,t,T){ fuegos(g,w,h,t,T.k); g.fillStyle="rgba(8,8,30,.55)"; for(let i=0;i*22<w;i++){ const a=8+22*az(i,8); g.fillRect(i*22,h-a,21,a); } g.fillStyle="#ffd98a"; for(let i=0;i*22<w;i++) if(az(i,9)>.4) g.fillRect(i*22+8,h-6,3,3); },
  patria(g,w,h,t){ guirnalda(g,w,t,PATRIA); colina(g,w,h,h*.97,5,1,"rgba(0,0,0,.18)"); },
  patriaFuegos(g,w,h,t){ guirnalda(g,w,t,PATRIA); g.save(); g.translate(0,h*.16); fuegos(g,w,h*.9,t,["#8ff0b8","#ffffff","#ff8d88"]); g.restore(); },
  guirnalda(g,w,h,t,T){ guirnalda(g,w,t,T.k); },
  reyes(g,w,h,t){ const x=w*.84,y=h*.3; g.fillStyle="rgba(255,235,160,.25)"; circ(g,x,y,26+Math.sin(t*2)*3); dib(g,"estrella","#ffe27a",x,y,17,Math.sin(t)*.08); colina(g,w,h,h*.86,7,2,"#8a5a2b"); colina(g,w,h,h*.97,6,.3,"#5e3b1c");
    for(let i=0;i<3;i++){ const a=w*.7+i*Math.min(40,w*.09),b=h*.86,k=["#ffd34d","#8fe3a5","#ff8f8f"][i]; g.fillStyle="#1c1238"; g.beginPath(); g.moveTo(a-9,b); g.lineTo(a+9,b); g.lineTo(a,b-28); g.fill(); circ(g,a,b-28,5.5); g.fillStyle=k; g.beginPath(); g.moveTo(a-6,b-32); g.lineTo(a-6,b-40); g.lineTo(a-3,b-36); g.lineTo(a,b-42); g.lineTo(a+3,b-36); g.lineTo(a+6,b-40); g.lineTo(a+6,b-32); g.fill(); } },
  velas(g,w,h,t,T){ for(let i=0;i<4;i++) vela(g,w*(.7+.08*i),h,h*(.28+.16*az(i,7)),t,i); for(let i=0;i<6;i++) dib(g,"flor",T.k[i%T.k.length],w*(.66+.058*i),h-5,11,i); },
  ofrenda(g,w,h,t){ guirnalda(g,w,t,["#ff9a1f","#e05aa8","#8f6be0","#3fb6b0"]); for(let i=0;i<4;i++) vela(g,w*(.7+.08*i),h,h*(.26+.14*az(i,7)),t,i); const n=Math.ceil(w*.46/21); for(let i=0;i<n;i++) dib(g,"cempa",["#ff9a1f","#ffb83d"][i%2],w*.57+i*21,h-5-3*az(i),13,i); },
  corazones(g,w,h,t){ for(const [x,y,r,f] of [[.82,.5,34,0],[.92,.28,17,1],[.71,.28,14,2]]){ const l=1+Math.max(0,Math.sin(t*2.6+f))*.1; dib(g,"corazon",f?"#ffc2d8":"#ff7fae",w*x,h*y,Math.min(r,h*.3)*l); } },
  globos(g,w,h,t){ const ks=["#ff6b6b","#ffd34d","#5fd38d","#ff9ecb","#b79bff"]; for(let i=0;i<5;i++) dib(g,"globo",ks[i],w*(.68+.066*i),h*(.5+.12*Math.sin(t*.9+i*1.7)),Math.min(38,h*.32),Math.sin(t*.8+i)*.08); },
  pizarron(g,w,h,t){ const a=Math.min(150,w*.3),b=h*.62,x=w-a-w*.05,y=h*.3; g.fillStyle="#b98a52"; g.fillRect(x-5,y-5,a+10,b+10); g.fillStyle="#16392a"; g.fillRect(x,y,a,b); g.fillStyle="#eef7f0"; g.font=`700 ${b*.34}px "Bricolage Grotesque",sans-serif`; g.textAlign="center"; g.textBaseline="middle"; g.fillText("E  F  P",x+a/2,y+b*.32); g.font=`700 ${b*.2}px "Bricolage Grotesque",sans-serif`; g.fillText("T  O  Z  L",x+a/2,y+b*.68); },
  lentes(g,w,h,t){ const x=w*.83,y=h*.52,r=Math.min(h*.25,w*.085,34),ab=Math.max(.08,Math.min(1,Math.abs(Math.sin(t*.55))*9)); for(const s of [-1,1]){ const cx=x+s*r*1.25; g.save(); g.translate(cx,y); g.fillStyle="rgba(255,255,255,.95)"; g.save(); g.scale(1,ab); g.beginPath(); g.ellipse(0,0,r*.72,r*.46,0,0,TAU); g.fill(); g.fillStyle="#2a93a8"; const d=Math.sin(t*.8)*r*.18; circ(g,d,0,r*.34); g.fillStyle="#0b2a33"; circ(g,d,0,r*.16); g.restore(); g.strokeStyle="#ffd34d"; g.lineWidth=4; g.beginPath(); g.arc(0,0,r,0,TAU); g.stroke(); g.restore(); } g.strokeStyle="#ffd34d"; g.lineWidth=4; g.beginPath(); g.moveTo(x-r*.25,y); g.quadraticCurveTo(x,y-r*.3,x+r*.25,y); g.stroke(); },
  noche(g,w,h,t){ g.fillStyle="#ffe9a8"; circ(g,w*.86,h*.32,Math.min(26,h*.2)); colina(g,w,h,h*.95,6,1,"#160c26"); for(const [x,r] of [[.72,18],[.82,24],[.93,17]]){ const a=w*x,b=h-r*.75; for(const s of [-.5,.5,0]){ g.fillStyle=s?"#e2700f":"#ff8f2b"; g.beginPath(); g.ellipse(a+s*r,b,r*.62,r*.8,0,0,TAU); g.fill(); } g.fillStyle="#3c7a35"; g.fillRect(a-2.5,b-r*1.05,5,r*.35); g.fillStyle=`rgba(255,226,120,${.8+.2*Math.sin(t*6+x*9)})`; for(const s of [-1,1]){ g.beginPath(); g.moveTo(a+s*r*.2,b-r*.1); g.lineTo(a+s*r*.55,b-r*.1); g.lineTo(a+s*r*.38,b-r*.42); g.fill(); } g.beginPath(); g.moveTo(a-r*.5,b+r*.15); g.quadraticCurveTo(a,b+r*.75,a+r*.5,b+r*.15); g.quadraticCurveTo(a,b+r*.4,a-r*.5,b+r*.15); g.fill(); } },
  pinata(g,w,h,t){ guirnalda(g,w,t,FIESTA); const x=w*.84,a=Math.sin(t*1.3)*.2,r=Math.min(20,h*.15); g.save(); g.translate(x,0); g.rotate(a); g.strokeStyle="#f0dcb0"; g.lineWidth=2; g.beginPath(); g.moveTo(0,0); g.lineTo(0,h*.5); g.stroke(); g.translate(0,h*.57); for(let i=0;i<7;i++){ g.save(); g.rotate(i*TAU/7); g.fillStyle=FIESTA[i%5]; g.beginPath(); g.moveTo(-r*.45,-r*.8); g.lineTo(r*.45,-r*.8); g.lineTo(0,-r*2.1); g.fill(); g.restore(); } for(let i=0;i<4;i++){ g.fillStyle=FIESTA[(i+1)%5]; circ(g,0,0,r*(1-i*.24)); } g.restore(); },
  navidad(g,w,h,t){ colina(g,w,h,h*.93,7,2,"#dcecf7"); pino(g,w*.68,h*.96,h*.5,"#17593f",true); pino(g,w*.96,h*.96,h*.56,"#17593f",true); const x=w*.83,a=h*.86,y=h*.98; pino(g,x,y,a,"#2d9160",false); dib(g,"estrella","#ffd34d",x,y-a*1.0,10+Math.sin(t*3),0); for(let i=0;i<13;i++){ const f=i%3,by=y-a*(.13+f*.25),an=a*(.3-f*.08),px=x+(az(i,2)-.5)*2*an*.75; g.fillStyle=["#ff5c5c","#ffd34d","#7fd0ff","#ffffff"][i%4]; g.globalAlpha=.55+.45*Math.sin(t*3+i*1.9); circ(g,px,by-a*.05*az(i,5),3.2); } g.globalAlpha=1; }
};

/* ===== Melodías =====
   Tradicionales o clásicas de dominio público, y originales de esta app. Cada nota: letra, # o b, octava : tiempos. "-" es silencio.
   [pulsos por minuto, compás, notas] */
const JOY="E5:1 E5:1 F5:1 G5:1 | G5:1 F5:1 E5:1 D5:1 | C5:1 C5:1 D5:1 E5:1 | E5:1.5 D5:.5 D5:2 | E5:1 E5:1 F5:1 G5:1 | G5:1 F5:1 E5:1 D5:1 | C5:1 C5:1 D5:1 E5:1 | D5:1.5 C5:.5 C5:2";
const MEL={
  primavera:[96,4,"-:3.5 E5:.5 | G#5:.5 G#5:.5 G#5:.5 F#5:.25 E5:.25 B5:1.5 B5:.25 A5:.25 | G#5:.5 G#5:.5 G#5:.5 F#5:.25 E5:.25 B5:1.5 B5:.25 A5:.25 | G#5:.5 A5:.25 B5:.25 A5:.5 G#5:.5 F#5:.5 D#5:.5 B4:.5 E5:.5 | G#5:.5 G#5:.5 G#5:.5 F#5:.25 E5:.25 B5:1.5 B5:.25 A5:.25 | G#5:.5 G#5:.5 G#5:.5 F#5:.25 E5:.25 B5:1.5 B5:.25 A5:.25 | G#5:.5 A5:.25 B5:.25 A5:.5 G#5:.5 F#5:.5 D#5:.5 E5:1"],
  verano:[112,4,"G5:.5 E5:.5 G5:1 A5:.5 G5:.5 E5:1 | F5:.5 D5:.5 F5:1 G5:.5 F5:.5 D5:1 | E5:.5 C5:.5 E5:.5 G5:.5 C6:1 B5:.5 A5:.5 | G5:3 -:1 | G5:.5 E5:.5 G5:1 A5:.5 G5:.5 E5:1 | F5:.5 D5:.5 F5:1 G5:.5 F5:.5 D5:1 | E5:.5 G5:.5 F5:.5 E5:.5 D5:1 B4:1 | C5:3 -:1"],
  otono:[84,3,"A4:1 C5:1 E5:1 | D5:2 C5:1 | B4:1 D5:1 F5:1 | E5:3 | F5:1 E5:1 D5:1 | C5:2 A4:1 | B4:1 C5:1 D5:1 | E5:3 | A5:1 G5:1 E5:1 | F5:2 D5:1 | G5:1 F5:1 D5:1 | E5:3 | F5:1 E5:1 D5:1 | C5:1 B4:1 E5:1 | A4:3 | -:3"],
  invierno:[108,3,"E5:1 G5:1 C6:1 | B5:2 G5:1 | A5:1 F5:1 A5:1 | G5:3 | E5:1 G5:1 E5:1 | D5:2 A5:1 | G5:1 F5:1 D5:1 | E5:3 | E5:1 G5:1 C6:1 | B5:2 G5:1 | A5:1 B5:1 C6:1 | D6:3 | C6:1 A5:1 F5:1 | G5:1 E5:1 D5:1 | C5:3 | -:3"],
  finanio:[92,4,"-:3 C5:1 | F5:1.5 F5:.5 F5:1 A5:1 | G5:1.5 F5:.5 G5:1 A5:1 | F5:1.5 F5:.5 A5:1 C6:1 | D6:3 D6:1 | C6:1.5 A5:.5 A5:1 F5:1 | G5:1.5 F5:.5 G5:1 A5:1 | F5:1.5 D5:.5 D5:1 C5:1 | F5:3 D6:1 | C6:1.5 A5:.5 A5:1 F5:1 | G5:1.5 F5:.5 G5:1 D6:1 | C6:1.5 A5:.5 A5:1 C6:1 | D6:3 D6:1 | C6:1.5 A5:.5 A5:1 F5:1 | G5:1.5 F5:.5 G5:1 A5:1 | F5:1.5 D5:.5 D5:1 C5:1 | F5:4"],
  alegria:[116,4,JOY+" | D5:1 D5:1 E5:1 C5:1 | D5:1 E5:.5 F5:.5 E5:1 C5:1 | D5:1 E5:.5 F5:.5 E5:1 D5:1 | C5:1 D5:1 G4:2 | "+JOY.slice(JOY.lastIndexOf("| E5:1 E5:1 F5:1")+2)],
  reyes:[132,3,"B5:2 A5:1 | G5:2 E5:1 | F#5:1 G5:1 F#5:1 | E5:3 | B5:2 A5:1 | G5:2 E5:1 | F#5:1 G5:1 F#5:1 | E5:3 | G5:2 G5:1 | A5:2 A5:1 | B5:2 B5:1 | D6:1 C6:1 B5:1 | A5:1 B5:1 A5:1 | G5:2 F#5:1 | E5:3 | -:3"],
  calma:[72,4,"G4:1 C5:1 E5:1 D5:1 | C5:2 A4:2 | F4:1 A4:1 C5:1 B4:1 | G4:3 -:1 | G4:1 C5:1 E5:1 G5:1 | F5:2 D5:2 | E5:1 D5:1 C5:1 B4:1 | C5:3 -:1"],
  marcha:[104,4,"G4:.75 G4:.25 C5:1 C5:1 D5:1 | E5:1.5 D5:.5 C5:2 | F5:.75 E5:.25 D5:1 G5:1 F5:1 | E5:3 G4:1 | A4:.75 B4:.25 C5:1 E5:1 G5:1 | F5:1.5 E5:.5 D5:2 | G5:1 F5:.5 E5:.5 D5:1 B4:1 | C5:3 -:1"],
  amor:[80,4,"F#5:2 E5:2 | D5:2 C#5:2 | B4:2 A4:2 | B4:2 C#5:2 | F#5:1 D5:1 E5:1 C#5:1 | D5:1 B4:1 C#5:1 A4:1 | B4:1 G4:1 A4:1 F#4:1 | B4:1 G4:1 A4:1 C#5:1 | D5:4"],
  jesus:[66,3,"-:.333 G4:.333 A4:.334 B4:.333 D5:.333 C5:.334 C5:.333 E5:.333 D5:.334 | D5:.333 G5:.333 F#5:.334 G5:.333 D5:.333 B4:.334 G4:.333 A4:.333 B4:.334 | C5:.333 D5:.333 E5:.334 D5:.333 C5:.333 B4:.334 A4:.333 B4:.333 G4:.334 | F#4:.333 G4:.333 A4:.334 D4:.333 F#4:.333 A4:.334 C5:.333 B4:.333 A4:.334 | B4:.333 G4:.333 A4:.334 B4:.333 D5:.333 C5:.334 C5:.333 E5:.333 D5:.334 | D5:.333 G5:.333 F#5:.334 G5:.333 D5:.333 B4:.334 G4:.333 A4:.333 B4:.334 | G4:3"],
  estrellita:[104,4,"C5:1 C5:1 G5:1 G5:1 | A5:1 A5:1 G5:2 | F5:1 F5:1 E5:1 E5:1 | D5:1 D5:1 C5:2 | G5:1 G5:1 F5:1 F5:1 | E5:1 E5:1 D5:2 | G5:1 G5:1 F5:1 F5:1 | E5:1 E5:1 D5:2 | C5:1 C5:1 G5:1 G5:1 | A5:1 A5:1 G5:2 | F5:1 F5:1 E5:1 E5:1 | D5:1 D5:1 C5:2"],
  son:[168,3,"G4:.5 C5:.5 E5:.5 G5:1 E5:.5 | F5:.5 E5:.5 D5:.5 B4:1.5 | G4:.5 B4:.5 D5:.5 F5:1 D5:.5 | E5:.5 D5:.5 C5:.5 G4:1.5 | A5:.5 G5:.5 F5:.5 A5:1 F5:.5 | G5:.5 F5:.5 E5:.5 C5:1.5 | D5:.5 E5:.5 F5:.5 B4:.5 C5:.5 D5:.5 | C5:1.5 C5:1.5 | G5:.5 G5:.5 E5:.5 G5:1.5 | F5:.5 F5:.5 D5:.5 F5:1.5 | E5:.5 F5:.5 G5:.5 D5:.5 E5:.5 B4:.5 | C5:2 -:1"],
  cuna:[76,3,"-:2 E5:.5 E5:.5 | G5:2 E5:.5 E5:.5 | G5:2 E5:.5 G5:.5 | C6:1 B5:1.5 A5:.5 | A5:1 G5:1 D5:.5 E5:.5 | F5:1 D5:1 D5:.5 E5:.5 | F5:2 D5:.5 F5:.5 | B5:.5 A5:.5 G5:1 B5:1 | C6:2 C5:.5 C5:.5 | C6:2 A5:.5 F5:.5 | G5:2 E5:.5 C5:.5 | F5:1 G5:1 A5:1 | G5:2 C5:.5 C5:.5 | C6:2 A5:.5 F5:.5 | G5:2 E5:.5 C5:.5 | F5:1 E5:1 D5:1 | C5:3"],
  minueto:[116,3,"D5:1 G4:.5 A4:.5 B4:.5 C5:.5 | D5:1 G4:1 G4:1 | E5:1 C5:.5 D5:.5 E5:.5 F#5:.5 | G5:1 G4:1 G4:1 | C5:1 D5:.5 C5:.5 B4:.5 A4:.5 | B4:1 C5:.5 B4:.5 A4:.5 G4:.5 | F#4:1 G4:.5 A4:.5 B4:.5 G4:.5 | A4:3 | D5:1 G4:.5 A4:.5 B4:.5 C5:.5 | D5:1 G4:1 G4:1 | E5:1 C5:.5 D5:.5 E5:.5 F#5:.5 | G5:1 G4:1 G4:1 | C5:1 D5:.5 C5:.5 B4:.5 A4:.5 | B4:1 C5:.5 B4:.5 A4:.5 G4:.5 | A4:1 B4:.5 A4:.5 G4:.5 F#4:.5 | G4:3"],
  companero:[132,3,"-:2.5 C5:.5 | E5:1 E5:.5 E5:.5 D5:.5 E5:.5 | F5:1.5 E5:1 E5:.5 | D5:1 D5:.5 D5:.5 C5:.5 D5:.5 | E5:1.5 C5:1 C5:.5 | E5:1 E5:.5 E5:.5 D5:.5 E5:.5 | F5:1.5 A5:1 A5:.5 | G5:.5 G5:.5 G5:.5 F5:1 D5:.5 | C5:3"],
  martinillo:[108,4,"C5:1 D5:1 E5:1 C5:1 | C5:1 D5:1 E5:1 C5:1 | E5:1 F5:1 G5:2 | E5:1 F5:1 G5:2 | G5:.5 A5:.5 G5:.5 F5:.5 E5:1 C5:1 | G5:.5 A5:.5 G5:.5 F5:.5 E5:1 C5:1 | C5:1 G4:1 C5:2 | C5:1 G4:1 C5:2"],
  montana:[108,4,"B4:.5 C#5:.5 D5:.5 E5:.5 F#5:.5 D5:.5 F#5:1 | F5:.5 C#5:.5 F5:1 E5:.5 C5:.5 E5:1 | B4:.5 C#5:.5 D5:.5 E5:.5 F#5:.5 D5:.5 F#5:.5 B5:.5 | A5:.5 F#5:.5 D5:.5 F#5:.5 A5:2 | B4:.5 C#5:.5 D5:.5 E5:.5 F#5:.5 D5:.5 F#5:1 | F5:.5 C#5:.5 F5:1 E5:.5 C5:.5 E5:1 | B4:.5 C#5:.5 D5:.5 E5:.5 F#5:.5 D5:.5 F#5:.5 B5:.5 | B4:4"],
  muertos:[88,3,"E5:1 A5:1 G5:1 | F5:2 E5:1 | D5:1 F5:1 E5:1 | C5:3 | B4:1 D5:1 F5:1 | E5:2 C5:1 | B4:1 C5:1 D5:1 | E5:3 | E5:1 A5:1 B5:1 | C6:2 A5:1 | G5:1 F5:1 D5:1 | E5:3 | F5:1 E5:1 D5:1 | C5:1 B4:1 G#4:1 | A4:3 | -:3"],
  cucaracha:[126,4,"-:2.5 C5:.5 C5:.5 C5:.5 | F5:1.5 A5:1 C5:.5 C5:.5 C5:.5 | F5:1.5 A5:2.5 | F5:1 F5:.5 E5:.5 E5:.5 D5:.5 D5:1 | C5:2.5 C5:.5 C5:.5 C5:.5 | E5:1.5 G5:1 C5:.5 C5:.5 C5:.5 | E5:1.5 G5:2.5 | C6:1 D6:.5 C6:.5 Bb5:.5 A5:.5 G5:1 | F5:3 -:1"],
  cascabel:[152,4,"E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:.5 | E5:4 | F5:1 F5:1 F5:1.5 F5:.5 | F5:1 E5:1 E5:1 E5:.5 E5:.5 | E5:1 D5:1 D5:1 E5:1 | D5:2 G5:2 | E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:.5 | E5:4 | F5:1 F5:1 F5:1.5 F5:.5 | F5:1 E5:1 E5:1 E5:.5 E5:.5 | G5:1 G5:1 F5:1 D5:1 | C5:4"],
  nochedepaz:[84,3,"G4:1.5 A4:.5 G4:1 | E4:3 | G4:1.5 A4:.5 G4:1 | E4:3 | D5:2 D5:1 | B4:3 | C5:2 C5:1 | G4:3 | A4:2 A4:1 | C5:1.5 B4:.5 A4:1 | G4:1.5 A4:.5 G4:1 | E4:3 | A4:2 A4:1 | C5:1.5 B4:.5 A4:1 | G4:1.5 A4:.5 G4:1 | E4:3 | D5:2 D5:1 | F5:1.5 D5:.5 B4:1 | C5:3 | E5:3 | C5:1.5 G4:.5 E4:1 | G4:1.5 F4:.5 D4:1 | C4:3"]
};
/* Las que no aparecen aquí usan la melodía de su mismo nombre */
const TOCA={anionuevo:"alegria",candelaria:"calma",constitucion:"marcha",bandera:"marcha",juarez:"marcha",mujer:"amor",optometria:"verano",vista:"verano",santa:"jesus",pascua:"alegria",nino:"estrellita",trabajo:"marcha",puebla:"son",patrias:"son",madres:"cuna",maestro:"minueto",padre:"companero",clases:"martinillo",halloween:"montana",buenfin:"alegria",revolucion:"cucaracha",guadalupe:"calma",posadas:"cascabel",navidad:"nochedepaz"};
const melodia=k=>MEL[TOCA[k]||k];
const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const hz=n=>{ const m=/^([A-G])([#b]?)(\d)$/.exec(n); return 440*2**((SEMI[m[1]]+(m[2]==="#"?1:m[2]==="b"?-1:0)+(+m[3]+1)*12-69)/12); };
const PAUSA=25; /* segundos de silencio entre repeticiones */
/* Volumen propio de este equipo: se guarda solo aquí, lo mueve cualquier usuario y no toca el ajuste compartido */
const son=(()=>{ let d=null; try{ d=JSON.parse(lee("odv-volumen")); }catch(e){} const v=d&&Number.isFinite(d.v)?Math.max(0,Math.min(100,Math.round(d.v))):50; return {v,mudo:!!(d&&d.mudo)}; })();
const ganancia=()=>son.mudo?0:.28*(son.v/100)**2; /* 50 % = el volumen bajito original (.07) */
function volumen(c){ Object.assign(son,c); son.v=Math.max(0,Math.min(100,son.v)); pon("odv-volumen",JSON.stringify(son)); if(pista&&ac) pista.sal.gain.setTargetAtTime(ganancia(),ac.currentTime,.04); pintaVol(); }
let secV=null;
function pintaVol(){ if(!secV) return; const q=s=>secV.querySelector(s),cero=son.mudo||!son.v;
  q("input").value=son.v; q("input").setAttribute("aria-valuetext",son.mudo?"Silenciado":son.v+" %"); q("output").textContent=son.mudo?"Silenciado":son.v+" %";
  q("#volMenos").disabled=son.v<=0; q("#volMas").disabled=son.v>=100; secV.classList.toggle("mudo",cero);
  q("#volMudo").textContent=son.mudo?"🔊 Activar sonido":"🔇 Silenciar"; q("#volMudo").setAttribute("aria-pressed",String(son.mudo));
  q("#volNota").textContent=vig().mus==="no"?"La melodía está apagada en todos los equipos. Tu volumen queda guardado para cuando se active.":"Solo cambia en este equipo."; }
let ac=null, pista=null;
function nota(a,out,f,t,d){ const l=Math.min(2.6,.7+d*1.1); for(const [m,v] of [[1,1],[2,.28],[4.02,.09]]){ const o=a.createOscillator(),g=a.createGain(); o.frequency.value=f*m; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.012); g.gain.exponentialRampToValueAtTime(.0008,t+l/Math.sqrt(m)); o.connect(g); g.connect(out); o.start(t); o.stop(t+l+.05); } }
function programa(a,k,ini){ const [bpm,,txt]=melodia(k),s=60/bpm,sal=a.createGain(); sal.gain.value=ganancia(); sal.connect(a.destination); let t=ini;
  for(const x of txt.split(/[\s|]+/)){ const [n,b]=x.split(":"),d=+b*s; if(n!=="-") nota(a,sal,hz(n),t,d); t+=d; } return {k,sal,fin:t+2}; }
function calla(){ if(!pista) return; const p=pista; pista=null; if(p.sal&&ac){ p.sal.gain.setTargetAtTime(0,ac.currentTime,.12); setTimeout(()=>p.sal.disconnect(),900); } }
/* Decide si debe sonar. El navegador solo deja sonar después del primer toque o tecla en la app */
function musica(){
  if(PUB) return;
  const m=vig().mus; if(!fondo||m==="no"||document.hidden){ if(m==="no") calla(); if(ac&&document.hidden) ac.suspend(); return; }
  if(!ac){ if(!(navigator.userActivation?navigator.userActivation.hasBeenActive:tocado)) return; const C=window.AudioContext||window.webkitAudioContext; if(!C) return; ac=new C(); }
  if(ac.state!=="running"){ ac.resume().then(()=>{ if(ac.state==="running") musica(); }).catch(()=>{}); return; }
  if(pista&&pista.k!==id) calla();
  if(!pista) pista=programa(ac,id,ac.currentTime+.15);
  else if(m==="siempre"&&ac.currentTime>pista.fin+PAUSA) pista=programa(ac,id,ac.currentTime+.15);
}
let tocado=false; for(const e of ["pointerup","keydown"]) addEventListener(e,()=>{ tocado=true; if(!ac||ac.state!=="running") musica(); },true);

/* ===== Motor ===== */
const quieto=matchMedia("(prefers-reduced-motion:reduce)");
/* cfg es lo que el Administrador aplicó para todos; bor es lo que está probando y aún no aplica */
const limpia=c=>({tema:c&&Object.hasOwn(TEMAS,c.tema)?c.tema:null,anim:!(c&&c.anim===false),mus:c&&["abrir","siempre"].includes(c.mus)?c.mus:"no",oculto:(c&&typeof c.oculto==="string"&&c.oculto)||null});
let cfg=limpia((()=>{ try{ return JSON.parse(lee("odv-temporada")); }catch(e){ return null; } })()), bor=null, admin=false, guardando=false, aviso="";
let T=null, id=null, anim=cfg.anim, fondo,letrero,cvL,sel, pz=[],pl=[], W=0,H=0,w=0,h=0,dpr=1, prev=0, raf=0;
const esOscuro=()=>{ const a=document.documentElement.getAttribute("data-theme"); return a?a==="dark":matchMedia("(prefers-color-scheme:dark)").matches; };
const mueve=()=>anim&&!quieto.matches;
/* Cada figura lleva el movimiento de su propio tema: en una fiesta se combina la estación con la celebración */
const EST=["primavera","verano","otono","invierno"];
function estacion(){ if(EST.includes(id)) return id; const cal=calendario(hoy()[0]),n=cal.find(c=>c[0]===id)[1]; return cal.filter(c=>EST.includes(c[0])&&n>=c[1]&&n<=c[2])[0][0]; }
function crea(n,A,B,esc,temas){ const r=[]; for(let i=0;i<n;i++){ const T=temas[i%temas.length],tp=T.p[Math.floor(i/temas.length)%T.p.length],z=.65+Math.random()*.7; r.push({tp,mov:T.mov||"cae",k:T.k[Math.floor(Math.random()*T.k.length)],x:Math.random()*A,y:Math.random()*B,r:TAM[tp]*z*esc,v:(18+22*z)*(tp==="confeti"?1.3:1),f:Math.random()*TAU,rot:Math.random()*TAU,vr:(Math.random()-.5)*1.6}); } return r; }
/* Sobre tarjetas blancas los tonos casi blancos se cambian por uno que sí se vea */
const CLAROS={"#ffffff":"#8db9de","#dcefff":"#79add9","#bfe0fa":"#69a0d0","#e8f5ff":"#8db9de","#d3e9fb":"#79add9","#f4f0ff":"#b9a2ee","#fff0b8":"#f0c94a","#ffe99a":"#f2bd2c","#fff3c2":"#e8c04a","#fff2cc":"#e8c04a","#ffe0ea":"#f59abb","#ffd1e0":"#f28fb2","#bdeef5":"#5fc0d0","#e3cbf6":"#b98ae0"};
const FIJOS=new Set(["globo","corazon","lentes","murcielago","estrella","solecito"]);
function pasoP(g,ps,A,B,dt,t,borde,alfa,aire=0){
  for(const p of ps){ const mov=p.mov; p.x+=aire*95*dt; p.rot+=aire*1.6*dt;
    let a=alfa,sx=1,rot;
    if(mov==="flota"){ p.y-=p.v*.18*dt; p.x+=Math.sin(t*.5+p.f)*6*dt; a*=.35+.65*Math.abs(Math.sin(t*.8+p.f)); }
    else if(mov==="sube"){ p.y-=p.v*.8*dt; p.x+=Math.sin(t*.9+p.f)*14*dt; }
    else if(mov==="vuela"){ p.x+=p.v*1.7*dt; p.y+=Math.sin(t*2+p.f)*18*dt; sx=.55+.45*Math.abs(Math.sin(t*7+p.f)); }
    else { p.y+=p.v*dt; p.x+=Math.sin(t*.9+p.f)*20*dt; p.rot+=p.vr*dt; if(p.tp==="hoja"||p.tp==="petalo"||p.tp==="confeti") sx=Math.cos(t*1.8+p.f)*.75+.25*(Math.cos(t*1.8+p.f)<0?-1:1); }
    const m=p.r*1.5; if(p.y>B+m){ p.y=-m; p.x=Math.random()*A; } else if(p.y<-m){ p.y=B+m; p.x=Math.random()*A; } if(p.x>A+m) p.x=-m; else if(p.x<-m) p.x=A+m;
    rot=FIJOS.has(p.tp)?Math.sin(t+p.f)*.14:p.rot;
    let k=p.k; if(borde&&CLAROS[k]) k=CLAROS[k]; if(borde&&p.tp==="murcielago"&&esOscuro()) k="#ff9d47";
    g.globalAlpha=a; g.save(); g.translate(p.x,p.y); g.rotate(rot); g.scale(sx,1); g.drawImage(sprite(p.tp,k,borde),-p.r,-p.r,p.r*2,p.r*2); g.restore();
  }
  g.globalAlpha=1;
}
function mide(){ estAct=estacion();
  dpr=Math.min(devicePixelRatio||1,2);
  const a=innerWidth,b=innerHeight; if(a!==W||Math.abs(b-H)>120||fondo.width!==Math.round(a*dpr)){ W=a; H=b; fondo.width=W*dpr; fondo.height=H*dpr; const e=TEMAS[estacion()]; pz=crea(Math.max(16,Math.min(44,Math.round(W*H/23000))),W,H,1.1,e===T?[T]:[e,T]); }
  const r=letrero.getBoundingClientRect(); if(r.width&&(Math.abs(r.width-w)>1||Math.abs(r.height-h)>1)){ w=r.width; h=r.height; cvL.width=w*dpr; cvL.height=h*dpr; pl=crea(Math.max(8,Math.min(22,Math.round(w/42))),w,h,.75,[T]); }
}
/* Ráfagas: cada tanto pasan líneas de aire y empujan a las figuras. Más fuertes en otoño e invierno */
const AIRE={primavera:.6,verano:.35,otono:1,invierno:.85};
function viento(g,t,e,osc){
  const per=11,c=Math.floor(t/per),u=(t/per-c)/.5; if(u>=1) return 0; const env=Math.sin(Math.PI*u)*AIRE[e];
  g.save(); g.strokeStyle=osc?"#cfe3f2":"#6f93ad"; g.lineCap="round"; g.lineJoin="round";
  for(let i=0;i<5;i++){ const y0=H*(.14+.74*az(c*5+i,2)),L=130+150*az(c*5+i,3),x1=-L+(W+L*2)*Math.max(0,u*1.35-.3*az(c*5+i,4)),am=7+7*az(i,5); if(x1<-L||x1-L>W) continue;
    const Y=x=>y0+Math.sin(x/75+i)*am; g.globalAlpha=(osc?.34:.42)*Math.min(1,env*1.4); g.lineWidth=2.2; g.beginPath(); for(let x=x1-L;x<=x1;x+=8) g.lineTo(x,Y(x));
    const cy=Y(x1); if(i%2) for(let a=0;a<=4.6;a+=.35){ const q=11-a*1.7; g.lineTo(x1+Math.sin(a)*q,cy-11+Math.cos(a)*q); } g.stroke(); }
  g.restore(); return env;
}
function solPagina(g,t,osc){
  const x=W-6,y=H*.7,R=Math.min(74,W*.15); g.save(); g.translate(x,y);
  const h=g.createRadialGradient(0,0,R*.6,0,0,R*4.4); h.addColorStop(0,"rgba(255,196,40,.30)"); h.addColorStop(1,"rgba(255,196,40,0)"); g.fillStyle=h; circ(g,0,0,R*4.4);
  g.rotate(t*.12); g.globalAlpha=osc?.26:.36; g.fillStyle="#ffbf2e"; for(let i=0;i<12;i++){ g.rotate(TAU/12); const l=R*(1.75+.2*Math.sin(t*1.6+i*2)); g.beginPath(); g.moveTo(-R*.13,-R*1.18); g.lineTo(R*.13,-R*1.18); g.lineTo(0,-l); g.fill(); } circ(g,0,0,R); g.restore();
}
let fuerza=.72, estAct="invierno";
function cuadro(dt,t){
  if(anim){ const g=fondo.getContext("2d"),e=estAct,osc=esOscuro(); g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,W,H);
    if(e==="verano") solPagina(g,t,osc);
    pasoP(g,pz,W,H,dt,t,!osc,fuerza,viento(g,t,e,osc)); }
  if(!letrero.hidden&&w){ const L=cvL.getContext("2d"); L.setTransform(dpr,0,0,dpr,0,0); L.clearRect(0,0,w,h); ESC[T.esc](L,w,h,t,T); pasoP(L,pl,w,h,dt,t,false,.8);
    /* Zona del texto más limpia para que siempre se lea */
    L.globalCompositeOperation="destination-out"; const q=L.createLinearGradient(0,0,w,0); q.addColorStop(0,"rgba(0,0,0,.8)"); q.addColorStop(.5,"rgba(0,0,0,.72)"); q.addColorStop(.78,"rgba(0,0,0,0)"); L.fillStyle=q; L.fillRect(0,0,w,h); L.globalCompositeOperation="source-over"; }
}
function bucle(ms){ raf=requestAnimationFrame(bucle); if(ms-prev<31) return; const dt=Math.min(.06,(ms-prev)/1000); prev=ms; cuadro(dt,ms/1000); }
function arranca(){ cancelAnimationFrame(raf); raf=0; if(!fondo) return; fondo.hidden=!anim; mide(); if(mueve()&&!document.hidden){ prev=performance.now(); cuadro(0,prev/1000); raf=requestAnimationFrame(bucle); } else cuadro(0,1.4); }
const vig=()=>bor||cfg;
const llave=()=>id+"-"+hoy()[0];
function aplica(){
  const nuevo=vig().tema||temaDe(...hoy()), an=vig().anim, otro=nuevo!==id, otraAn=an!==anim;
  anim=an; if(otro){ id=nuevo; T=TEMAS[id]; pintaColores(T); }
  if(!fondo) return;
  const oc=vig().oculto===llave(), antes=letrero.hidden; letrero.hidden=oc; letrero.querySelector("button").hidden=!admin;
  if(otro||!letrero.dataset.ok){ letrero.dataset.ok="1"; letrero.querySelector("h2").textContent=T.t; letrero.querySelector("p").textContent=T.m; W=w=0; arranca(); }
  else if(otraAn||oc!==antes) arranca();
  musica(); pintaMenu();
}
function cambia(c){ bor={...vig(),...c}; if(JSON.stringify(bor)===JSON.stringify(cfg)) bor=null; aviso=""; aplica(); }
async function guarda(){
  if(!admin||!bor||guardando||!api.guardar) return; const n=bor; guardando=true; aviso="Guardando…"; pintaMenu();
  try{ await api.guardar(n); cfg=n; if(bor===n) bor=null; pon("odv-temporada",JSON.stringify(cfg)); aviso="Listo. Se aplica en todos los equipos en menos de un minuto."; }
  catch(e){ aviso="No se pudo guardar. Revisa tu conexión e inténtalo de nuevo."; }
  guardando=false; aplica();
}
let sec=null;
function pintaMenu(){
  pintaVol(); if(!sec) return; sec.hidden=!admin; if(!admin) return;
  const v=vig(); sec.querySelectorAll("[data-an]").forEach(b=>b.setAttribute("aria-checked",String((b.dataset.an==="si")===v.anim)));
  sec.querySelectorAll("[data-mu]").forEach(b=>b.setAttribute("aria-checked",String(b.dataset.mu===v.mus)));
  sel.value=v.tema||""; const oc=v.oculto===llave(); sec.querySelector("#estVer").textContent=oc?"Mostrar el mensaje":"Ocultar el mensaje de esta fecha";
  sec.querySelector("#estGuardar").hidden=sec.querySelector("#estDescartar").hidden=!bor; sec.querySelector("#estGuardar").disabled=guardando;
  sec.querySelector("#estNota").textContent=aviso||(bor?"Vista previa: por ahora solo la ves tú.":cfg.tema?`Fijo en todos los equipos: ${TEMAS[cfg.tema].n}. No cambia solo hasta que elijas Automático.`:"Automático en todos los equipos, según la fecha.");
}
function monta(){
  fondo=document.createElement("canvas"); fondo.id="estFondo"; fondo.setAttribute("aria-hidden","true"); document.body.append(fondo);
  letrero=document.createElement("section"); letrero.id="estLetrero"; letrero.setAttribute("aria-label","Mensaje de temporada");
  letrero.innerHTML='<canvas aria-hidden="true"></canvas><div class="tx"><h2></h2><p></p></div><button type="button" aria-label="Ocultar este mensaje" title="Ocultar este mensaje">×</button>';
  cvL=letrero.querySelector("canvas"); if(PUB){ aplica(); addEventListener("resize",arranca); document.addEventListener("visibilitychange",arranca); quieto.addEventListener("change",arranca); setInterval(aplica,60000); return; }
  document.querySelector(".wrap").prepend(letrero);
  letrero.querySelector("button").onclick=()=>{ if(!admin) return; cambia({oculto:llave()}); const m=document.getElementById("userMenu"); if(m) setTimeout(()=>{ m.hidden=false; },0); };
  sec=document.createElement("div"); sec.className="menu-sec"; sec.id="estMenu"; sec.hidden=true;
  sec.innerHTML='<span class="label">Decoración en todos los equipos</span><div class="theme" role="radiogroup" aria-label="Animación"><button type="button" role="radio" data-an="si">Con animación</button><button type="button" role="radio" data-an="no">Sin animación</button></div><span class="small muted">Melodía bajita</span><div class="theme" role="radiogroup" aria-label="Melodía"><button type="button" role="radio" data-mu="no">Sin</button><button type="button" role="radio" data-mu="abrir">Al abrir</button><button type="button" role="radio" data-mu="siempre">Continua</button></div><label class="small muted" for="estSel">Temporada</label><select id="estSel"></select><button class="btn ghost sm" type="button" id="estVer"></button><span class="small muted" id="estNota" role="status"></span><button class="btn sm" type="button" id="estGuardar">Aplicar en todos los equipos</button><button class="btn ghost sm" type="button" id="estDescartar">Descartar</button>';
  sec.querySelectorAll("[data-an]").forEach(b=>b.onclick=()=>cambia({anim:b.dataset.an==="si"}));
  sec.querySelectorAll("[data-mu]").forEach(b=>b.onclick=()=>{ calla(); cambia({mus:b.dataset.mu}); });
  sel=sec.querySelector("select"); sel.innerHTML='<option value="">Automático (según la fecha)</option>'+Object.keys(TEMAS).map(k=>`<option value="${k}">${TEMAS[k].n}</option>`).join("");
  sel.onchange=()=>{ cambia({tema:sel.value||null,oculto:null}); scrollTo({top:0}); };
  sec.querySelector("#estVer").onclick=()=>cambia({oculto:vig().oculto===llave()?null:llave()});
  sec.querySelector("#estGuardar").onclick=guarda;
  sec.querySelector("#estDescartar").onclick=()=>{ bor=null; aviso=""; aplica(); };
  const salir=document.getElementById("logoutBtn"); salir.parentNode.insertBefore(sec,salir);
  secV=document.createElement("div"); secV.className="menu-sec"; secV.id="volMenu";
  secV.innerHTML='<div class="cab"><label class="label" for="volRango">Volumen en este equipo</label><output for="volRango"></output></div><div class="fila"><button class="btn ghost sm" type="button" id="volMenos" aria-label="Bajar volumen">−</button><input type="range" id="volRango" min="0" max="100" step="5"><button class="btn ghost sm" type="button" id="volMas" aria-label="Subir volumen">+</button></div><button class="btn ghost sm" type="button" id="volMudo"></button><span class="small muted" id="volNota"></span>';
  secV.querySelector("input").oninput=e=>volumen({v:+e.target.value,mudo:false});
  secV.querySelector("#volMenos").onclick=()=>volumen({v:son.v-10,mudo:false});
  secV.querySelector("#volMas").onclick=()=>volumen({v:son.v+10,mudo:false});
  secV.querySelector("#volMudo").onclick=()=>volumen(son.mudo&&!son.v?{v:50,mudo:false}:{mudo:!son.mudo});
  sec.parentNode.insertBefore(secV,sec);
  aplica();
  if(window.ResizeObserver) new ResizeObserver(()=>arranca()).observe(letrero);
  addEventListener("resize",arranca); document.addEventListener("visibilitychange",()=>{ if(!document.hidden) aplica(); arranca(); musica(); });
  quieto.addEventListener("change",arranca);
  setInterval(musica,2000);
  setInterval(aplica,60000); /* el equipo de la tienda queda abierto: cambia solo a medianoche */
}
/* Lo usa index.html: recibe el ajuste compartido, avisa si quien entró es Administrador y guarda */
const api=window.odvTemporada={TEMAS,temaDe,MEL,melodia,programa,guardar:null,suena:()=>pista&&ac?{k:pista.k,estado:ac.state,vol:pista.sal.gain.value}:null,
  recibe(d){ const n=limpia(d); if(JSON.stringify(n)===JSON.stringify(cfg)) return; cfg=n; pon("odv-temporada",JSON.stringify(cfg)); aplica(); },
  admin(si){ if(admin===!!si) return; admin=!!si; if(!admin) bor=null; aplica(); }};
aplica();
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",monta); else monta();
})();
