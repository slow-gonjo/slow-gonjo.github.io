(function(){
'use strict';
const W=window.WEB,PROY=W.proyecto,R=W.rutas,main=document.querySelector('main'),$=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const n=(x,d=1)=>x==null||x===''?'–':Number(x).toLocaleString('es-ES',{maximumFractionDigits:d,useGrouping:'always'});
const recom=v=>W.rec.find(x=>v>=x[1])||W.rec[W.rec.length-1];
R.forEach(r=>{r.rec=recom(r.g.moto);r.moto=r.g.moto;r.div=r.g.disfrute;r.tec=r.g.dificultad});
/* con la misma nota va delante la de mas disfrute y luego la de mejor paisaje, como en los videos */
const desempate=(a,b)=>b.moto-a.moto||(b.g.notas['Disfrute conducción SG']||0)-(a.g.notas['Disfrute conducción SG']||0)||(b.g.notas.Paisaje||0)-(a.g.notas.Paisaje||0)||(a.c<b.c?-1:1);
const porNota=[...R].sort(desempate),ULTIMO=Math.max(0,...R.map(r=>r.cap));
const chapa=r=>`<span class="rec" style="background:${r.rec[2]}">${esc(r.rec[0])}</span>`;
const enlace=r=>'#/ficha/'+encodeURIComponent(r.c);
const mini=r=>r.yt?` style="background-image:url(https://i.ytimg.com/vi/${esc(r.yt)}/hqdefault.jpg)"`:'';
/* la placa de cada carretera, con el color de las señales segun su red */
const PLACAS=[['Regional','#f08c1a','#17130c'],['Comarcal','#1f7a46','#fff'],['Local','#f5c518','#17130c']];
const placa=r=>{const [,f,t]=PLACAS.find(x=>String(r.clase).startsWith(x[0]))||['','#fff','#17130c'];return `<span class="placa" style="--pl:${f};background:${f};color:${t}">${esc(r.c)}</span>`};
/* el perfil pequeño. Con menos de 350 m de desnivel no se estira, para que un llano no parezca un puerto */
function mini2(r){
  const p=r.perfil||[];if(p.length<2)return '<span class="mperfil"></span>';
  const a=Math.min(...p),s=Math.max(Math.max(...p)-a,350),l=p.map((v,i)=>`${(i/(p.length-1)*600).toFixed(1)},${(62-(v-a)/s*56).toFixed(1)}`).join(' ');
  return `<svg class="mperfil" viewBox="0 0 600 66" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,66 ${l} 600,66" fill="${r.rec[2]}" fill-opacity=".2"/><polyline points="${l}" fill="none" stroke="${r.rec[2]}" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`;
}
const tira=(r,dato)=>`<a class="tira" href="${enlace(r)}"><span>${placa(r)}</span><span><h3>${esc(r.n)}</h3><small>${n(r.km)} km · sube ${n(r.asc,0)} m · ${typeof dato==='string'?dato:'capítulo '+r.cap}</small>${chapa(r)}</span>${mini2(r)}<b class="num">${n(r.moto)}</b></a>`;
/* sobre el mapa oscuro, los mismos colores pero mas claros */
const claro=h=>'#'+[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16);return Math.round(v+(255-v)*.38).toString(16).padStart(2,'0')}).join('');
const baseMapa=m=>L.tileLayer('https://www.ign.es/wmts/ign-base?layer=IGNBaseTodo&style=default&tilematrixset=GoogleMapsCompatible&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image/png&TileMatrix={z}&TileCol={x}&TileRow={y}',{maxZoom:18,attribution:'© Instituto Geográfico Nacional'}).addTo(m);
const cifras=a=>`<div class="cifras">${a.map(([v,t])=>`<div><b>${v}</b><span>${t}</span></div>`).join('')}</div>`;
let limpiar=[];
/* los textos que se cambian en «Tu proyecto» */
const T=Object.fromEntries(Object.entries(PROY.textos).map(([k,v])=>[k,esc(v)]));

function inicio(){
  const mejores=porNota.filter(r=>r.rec[0]===W.rec[0][0]);
  const destacadas=mejores.length?mejores:porNota.slice(0,3);
  const ultimas=[...R].sort((a,b)=>b.cap-a.cap).slice(0,4);
  main.innerHTML=`<header class="hero"><div class="tx"><h1>${T.heroTitulo}</h1><p>${T.heroTexto}</p><a class="boton" href="#/rutas">${T.heroBoton}</a></div><div id="mapah"></div><a class="panel" id="panel" hidden></a></header>
  <section class="ancho" style="padding-top:8px">${cifras([[R.length,'carreteras'],[n(R.reduce((a,r)=>a+r.km,0),0),'kilómetros medidos'],[n(R.reduce((a,r)=>a+(r.asc||0),0),0),'metros subidos'],[n(Math.round(R.reduce((a,r)=>a+r.km*(r.g.curvasKm||0),0)/100)*100,0),'curvas, aproximadamente']])}</section>
  <section class="ancho"><span class="ante">${T.mejoresAntes}</span><h2>${mejores.length?esc(W.rec[0][0])+'s':'Mejor puntuadas'}</h2><p class="sub">${T.mejoresTexto}</p><div>${destacadas.map(tira).join('')}</div></section>
  <section class="ancho"><span class="ante">${T.ultimasAntes}</span><h2>${T.ultimasTitulo}</h2><p class="sub">${T.ultimasTexto}</p><div>${ultimas.map(tira).join('')}</div></section>`;
  const mapa=L.map('mapah',{scrollWheelZoom:false,zoomControl:false,zoomSnap:.25,dragging:!L.Browser.mobile});baseMapa(mapa);L.control.zoom({position:'bottomleft'}).addTo(mapa);limpiar.push(()=>mapa.remove());
  if(!R.length){mapa.setView([40.2,-3.7],6);return}
  const encuadrar=()=>mapa.fitBounds(L.latLngBounds(R.flatMap(r=>r.linea)),{animate:false,...(innerWidth>760?{paddingTopLeft:[Math.min(innerWidth*.34,Math.max(20,(innerWidth-1120)/2)+430),30],paddingBottomRight:[40,90]}:{padding:[14,14]})});
  encuadrar();addEventListener('resize',encuadrar);limpiar.push(()=>removeEventListener('resize',encuadrar));
  const lineas=new Map(R.map(r=>{const l=L.polyline(r.linea,{color:claro(r.rec[2]),weight:4,opacity:.9}).addTo(mapa);
    L.polyline(r.linea,{weight:22,opacity:0}).addTo(mapa).on('mouseover click',()=>elegir(r));return [r.c,l]}));
  function elegir(r){
    lineas.forEach((l,c)=>l.setStyle(c===r.c?{weight:9,opacity:1}:{weight:4,opacity:.8}));lineas.get(r.c).bringToFront();
    const p=$('panel');p.hidden=false;p.href=enlace(r);
    p.innerHTML=`${placa(r)}<h3>${esc(r.n)}</h3><span><i class="pto" style="background:${claro(r.rec[2])}"></i>${esc(r.rec[0])}</span><div class="fila"><span><b class="num">${n(r.moto)}</b> <small>en moto</small></span><small>${n(r.km)} km<br>capítulo ${r.cap}</small></div><u>Ver la ficha</u>`;
  }
  elegir(destacadas[0]);
}

function rutas(){
  const clases=[...new Set(R.map(r=>r.clase).filter(Boolean))].sort();
  main.innerHTML=`<section class="ancho" style="padding-top:32px"><h2>Rutas recorridas</h2><p class="sub">Pulsa una carretera en la lista o en el mapa para abrir su ficha.</p>
  <div class="filtros"><input id="bus" placeholder="Buscar código, nombre o localidad" size="32"><select id="cla"><option value="">Todas las categorías</option>${clases.map(c=>`<option>${esc(c)}</option>`).join('')}</select><select id="ord"><option value="cap">Más recientes primero</option><option value="moto">Mejor nota primero</option><option value="km">Más largas primero</option></select><span id="cuantas"></span></div>
  <div class="rutas"><div id="lista"></div><div id="mapag"></div></div><div class="ley">${W.rec.map(x=>`<span><i style="background:${x[2]}"></i>${esc(x[0])}</span>`).join('')}</div></section>`;
  const mapa=L.map('mapag');baseMapa(mapa);limpiar.push(()=>mapa.remove());
  if(R.length)mapa.fitBounds(L.latLngBounds(R.flatMap(r=>r.linea)),{padding:[20,20]});else mapa.setView([40.2,-3.7],6);
  const lineas=new Map(R.map(r=>{const l=L.polyline(r.linea,{color:r.rec[2],weight:4}).bindTooltip(`${r.c} · ${r.n}`,{sticky:true});l.on('click',()=>location.hash=enlace(r));l.on('mouseover',()=>l.setStyle({weight:8}));l.on('mouseout',()=>l.setStyle({weight:4}));return [r.c,l]}));
  const pintar=()=>{
    const q=$('bus').value.trim().toLowerCase(),c=$('cla').value,o=$('ord').value;
    const v=R.filter(r=>(!c||r.clase===c)&&`${r.c} ${r.n} ${r.sentido}`.toLowerCase().includes(q)).sort((a,b)=>b[o]-a[o]);
    $('cuantas').textContent=v.length+' rutas';
    $('lista').innerHTML=v.map(r=>`<a href="${enlace(r)}" data-c="${esc(r.c)}"><span class="alto">${placa(r)}${chapa(r)}<b class="num">${n(r.moto)}</b></span><h3>${esc(r.n)}</h3><small>${n(r.km)} km · capítulo ${r.cap}</small>${mini2(r)}</a>`).join('')||'<a>No hay ninguna ruta que coincida</a>';
    lineas.forEach(l=>l.remove());v.forEach(r=>lineas.get(r.c).addTo(mapa));
    $('lista').querySelectorAll('[data-c]').forEach(a=>{const l=lineas.get(a.dataset.c);a.onmouseenter=()=>{l.setStyle({weight:8});l.bringToFront()};a.onmouseleave=()=>l.setStyle({weight:4})});
  };
  $('bus').oninput=pintar;$('cla').onchange=pintar;$('ord').onchange=pintar;pintar();
}

const SOLO=['Paisaje','Tranquilidad','Cultura'];  // tambien se puede ordenar por uno de estos criterios
const F={rec:'',cla:'',km:'',dif:'',hasta:'',perfil:'Moto',col:'nota',s:-1};
function clasificacion(){
  const clases=[...new Set(R.map(r=>r.clase).filter(Boolean))].sort(),perfiles=[...new Set(R.flatMap(r=>Object.keys(r.g.perfiles)))];
  const sel=(id,primero,ops)=>`<select id="${id}">${primero?`<option value="">${primero}</option>`:''}${ops.map(([v,t])=>`<option value="${esc(v)}" ${F[id]===v?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
  main.innerHTML=`<section class="ancho" style="padding-top:32px"><h2>Clasificación</h2><p class="sub">Elige tu ruta: filtra, ordena pulsando los títulos y pulsa una fila para ver la ficha. Para ver la clasificación de un capítulo, con esa carretera y las anteriores, elígelo en «Hasta el capítulo».</p>
  <div class="filtros"><span>Ordenar por</span><select id="perfil">${[['Según cómo viajes',perfiles],['Por un solo criterio',SOLO]].map(([t,l])=>`<optgroup label="${t}">${l.map(p=>`<option ${F.perfil===p?'selected':''}>${esc(p)}</option>`).join('')}</optgroup>`).join('')}</select>${sel('hasta',`Hasta el último capítulo (${ULTIMO})`,[...R].filter(r=>r.cap<ULTIMO).sort((a,b)=>b.cap-a.cap).map(r=>[String(r.cap),`Hasta el capítulo ${r.cap} · ${r.c}`]))}<button class="boton" id="verf" aria-expanded="false">Filtros</button><div class="masf" id="masf">${sel('rec','Cualquier recomendación',W.rec.map(x=>[x[0],x[0]]))}${sel('cla','Todas las categorías',clases.map(c=>[c,c]))}${sel('km','Cualquier longitud',[['c','Menos de 10 km'],['m','De 10 a 25 km'],['l','Más de 25 km']])}${sel('dif','Cualquier dificultad',[['f','Fácil (menos de 4)'],['m','Media (de 4 a 7)'],['d','Alta (7 o más)']])}<button class="boton" id="quitar">Quitar filtros</button></div><span id="cuantas"></span></div><div class="tabla"><table></table></div></section>`;
  const pintar=()=>{
    const nota=r=>SOLO.includes(F.perfil)?r.g.notas[F.perfil]:r.g.perfiles[F.perfil];
    const rango={c:k=>k<10,m:k=>k>=10&&k<=25,l:k=>k>25},dif={f:d=>d<4,m:d=>d>=4&&d<7,d:d=>d>=7};
    const cuentan=R.filter(r=>!F.hasta||r.cap<=+F.hasta),orden=[...cuentan].sort((a,b)=>nota(b)-nota(a)||desempate(a,b)),puesto=new Map(orden.map((r,i)=>[r.c,i+1]));
    const COL=[['puesto','Puesto',r=>puesto.get(r.c),''],['c','Carretera',r=>r.c,'izq'],['rec','Recomendación',r=>r.moto,'sec'],['subida','Perfil (por subida)',r=>r.asc,'sec'],['nota',F.perfil,nota,''],['div','Disfrute conducción SG',r=>r.div,''],['tec','Dificultad',r=>r.tec,'sec'],['km','km',r=>r.km,'sec']];
    const val=(COL.find(c=>c[0]===F.col)||COL[3])[2];
    const v=cuentan.filter(r=>(!F.rec||r.rec[0]===F.rec)&&(!F.cla||r.clase===F.cla)&&(!F.km||rango[F.km](r.km))&&(!F.dif||(r.tec!=null&&dif[F.dif](r.tec)))).sort((a,b)=>{const x=val(a),y=val(b);return F.s*(typeof x==='number'&&typeof y==='number'?x-y:String(x??'').localeCompare(String(y??''),'es',{numeric:true}))||puesto.get(a.c)-puesto.get(b.c)});
    $('cuantas').textContent=v.length+' carreteras';
    const puestos=['rec','cla','km','dif'].filter(k=>F[k]).length;$('verf').textContent='Filtros'+(puestos?` (${puestos})`:'');
    main.querySelector('table').innerHTML=`<thead><tr>${COL.map(([k,t,,cl])=>`<th class="${cl}" data-k="${k}">${esc(t)} ${F.col===k?(F.s>0?'▲':'▼'):''}</th>`).join('')}</tr></thead><tbody>${v.map(r=>`<tr data-h="${enlace(r)}"><td>${puesto.get(r.c)}</td><td class="izq"><a href="${enlace(r)}">${placa(r)}</a><br><small>${esc(r.n)}</small></td><td class="sec">${chapa(r)}</td><td class="sec">${mini2(r)}</td><td><b class="num">${n(nota(r))}</b></td><td>${n(r.div)}</td><td class="sec">${n(r.tec)}</td><td class="sec">${n(r.km)}</td></tr>`).join('')}</tbody>`;
    main.querySelectorAll('th').forEach(th=>th.onclick=()=>{const k=th.dataset.k;F.s=F.col===k?-F.s:(k==='puesto'||k==='c'?1:-1);F.col=k;pintar()});
    main.querySelectorAll('tbody tr').forEach(tr=>tr.onclick=()=>location.hash=tr.dataset.h);
  };
  ['perfil','hasta','rec','cla','km','dif'].forEach(id=>$(id).onchange=e=>{F[id]=e.target.value;pintar()});
  $('verf').onclick=()=>$('verf').setAttribute('aria-expanded',$('masf').classList.toggle('on'));
  $('quitar').onclick=()=>{Object.assign(F,{rec:'',cla:'',km:'',dif:'',hasta:'',perfil:'Moto',col:'nota',s:-1});clasificacion()};
  pintar();
}

/* cuanto pesa cada criterio en cada forma de viajar: sale del programa al generar la web */
function tablaPesos(){
  const w=W.pesos;if(!w)return '';
  const reves=w.perfiles.filter(p=>p[2]||p[3]).map(p=>p[0].toLowerCase());
  return `<h3 id="pesos">Cuánto pesa cada criterio</h3><p>Cada columna suma 100. El guion indica que ese criterio no cuenta.</p>
  <div class="tabla pesos"><table><thead><tr><th class="izq">Criterio</th>${w.perfiles.map(p=>`<th>${esc(p[0])}</th>`).join('')}</tr></thead><tbody>${w.criterios.map((c,i)=>`<tr><td class="izq">${esc(c)}</td>${w.perfiles.map(p=>{const v=p[1][i],mas=v>0&&v>=[...p[1]].sort((a,b)=>b-a)[2];return `<td>${v?(mas?`<b>${n(v)} %</b>`:n(v)+' %'):'–'}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>
  <ul><li>En negrita, lo que más cuenta en cada forma de viajar.</li>${reves.length?`<li>En ${esc(reves.join(' y '))}, las curvas y el desnivel cuentan al revés: lo que es bueno en moto, ahí resta.</li>`:''}${w.perfiles.some(p=>p[0]==='Bicicleta'&&!p[1][w.criterios.indexOf('Desnivel')])?'<li>En bicicleta el desnivel no suma ni resta: unos buscan puertos y otros los evitan. Por eso cada ficha indica aparte la dureza de ida y de vuelta.</li>':''}<li>Si a una carretera le falta la nota de un criterio, su peso se reparte entre los demás.</li></ul>${ejemplo(w)}`;
}
/* la carretera con mejor nota, sumada paso a paso. Si la suma no diera la nota publicada, no sale */
function ejemplo(w){
  const m=w.perfiles.find(p=>p[0]==='Moto'),r=porNota[0];if(!m||!r||m[2]||m[3])return '';
  const l=w.criterios.map((c,i)=>[c,r.g.notas[c],m[1][i]]).filter(x=>x[1]!=null&&x[2]),t=l.reduce((a,x)=>a+x[2],0),suma=l.reduce((a,x)=>a+x[1]*x[2],0)/t;
  if(Math.abs(suma-r.moto)>.06)return '';
  const d=v=>v.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2});
  return `<h3>Un ejemplo: la ${esc(r.c)} en moto</h3><p>Es la carretera con mejor nota hasta ahora. Cada criterio aporta su nota multiplicada por su peso, y la suma es la nota final.</p>
  <div class="tabla pesos"><table><thead><tr><th class="izq">Criterio</th><th>Nota</th><th>Peso</th><th>Aporta</th></tr></thead><tbody>${l.sort((a,b)=>b[1]*b[2]-a[1]*a[2]).map(x=>`<tr><td class="izq">${esc(x[0])}</td><td>${n(x[1])}</td><td>${n(100*x[2]/t)} %</td><td>${d(x[1]*x[2]/t)}</td></tr>`).join('')}<tr class="total"><td class="izq">Nota de moto</td><td></td><td></td><td>${n(r.moto)}</td></tr></tbody></table></div><p><a href="${enlace(r)}">Ver la ficha de la ${esc(r.c)}</a></p>`;
}

function puntuacion(){
  const t=(cab,filas)=>`<table><tr>${cab.map(c=>`<th>${c}</th>`).join('')}</tr>${filas.map(f=>`<tr>${f.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
  main.innerHTML=`<div class="franja" style="background-image:url(img/montana.jpg);background-position:center 72%"></div><section class="ancho"><div class="texto"><h2>Cómo puntúo las carreteras</h2>
  <div class="ojo"><h3>¿En un vídeo has visto otra nota?</h3><p>Es posible, por tres motivos:</p><ul><li>He ido mejorando la forma de puntuar.</li><li>He vuelto a medir y revisar datos de las carreteras.</li><li>Cada capítulo nuevo puede mover los puestos.</li></ul><p>Los vídeos se quedan como se publicaron. <b>La nota que vale es siempre la de esta web.</b></p></div>
  <p>Puntúo cada carretera de 1 a 10 en doce criterios y con ellos calculo una nota distinta según cómo viajes: en moto, en automóvil, en bicicleta o en autocaravana. Cada una da más peso a lo que más le importa${W.pesos?': más abajo tienes los pesos y un ejemplo':''}.</p><p>Si buscas sobre todo paisaje, tranquilidad o cultura, en la <a href="#/clasificacion">clasificación</a> puedes ordenar las carreteras por ese criterio.</p>
  <h3>Un sistema semiautomático</h3><p>Parte de los datos los calcula un programa y parte son observaciones mías.</p>${t(['Origen','Qué datos'],[['Calculado a partir del track y revisado','Longitud, desnivel, pendientes, curvas y su nota, y dificultad técnica'],['Obtenido de mapas y catálogos oficiales y revisado','Anchura, patrimonio, travesías de pueblo y servicios'],['Observado al recorrer la carretera','Firme, limpieza, paisaje, tráfico, riesgos y disfrute conducción SG']])}
  <h3>Antes de salir, ten en cuenta</h3><ul><li><b>Puede haber errores.</b> El track, los mapas y la detección automática no son exactos.</li><li><b>Cada ficha refleja una fecha.</b> Indica cuándo se recorrió la carretera; el firme, la vegetación, las obras, el tráfico y los servicios pueden haber cambiado desde entonces.</li><li><b>No es una guía de seguridad.</b> Sirve para comparar rutas. Conduce según lo que veas en cada momento.</li></ul>
  <p>Si detectas un dato equivocado, cuéntamelo en los comentarios del vídeo.</p>
  <h3>Qué significa cada recomendación</h3><p>Sale de la nota de moto.</p>${t(['Recomendación','Nota de moto'],W.rec.map((x,i)=>[`<span class="rec" style="background:${x[2]}">${esc(x[0])}</span>`,!i?n(x[1])+' o más':i<W.rec.length-1?'de '+n(x[1])+' a '+n(W.rec[i-1][1]-.1):'menos de '+n(W.rec[i-1][1])]))}
  <h3>Los doce criterios</h3>${t(['Criterio','Cómo se obtiene'],[['Curvas','Sale sola del track: cuántas curvas hay por kilómetro, de qué tipo son y si se encadenan tornantes'],['Paisaje','Observación en ruta, miradores, puntos destacados y monumentos naturales a menos de 500 m'],['Firme','Estado del asfalto, por tramos'],['Fluidez','Kilómetros sin pueblos, semáforos, stops u obras'],['Tranquilidad','Tráfico observado'],['Cultura','Elementos protegidos en proporción a la longitud'],['Servicios','2 puntos por cada tipo de servicio disponible'],['Seguridad','10 menos los riesgos, según la parte de carretera afectada; ganado y fauna restan la mitad'],['Limpieza','Márgenes y calzada, por tramos'],['Anchura','Metros de calzada, por tramos'],['Desnivel','Metros de subida y bajada por km'],['Disfrute conducción SG',`Sensaciones ${esc(PROY.canal)}. ${esc(PROY.nota)}, de 0 a 10: cómo se disfruta conduciéndola, al margen del firme, la anchura y la dificultad`]])}
  <p>Cuando algo cambia a lo largo de la carretera, la nota es la media según los kilómetros de cada tramo.</p>
  ${tablaPesos()}
  <h3>Curvas, dificultad y disfrute conducción SG: no son lo mismo</h3>${t(['Dato','Qué dice','De dónde sale','¿Cuenta en la nota de moto?'],[['<b>Curvas</b>','Si las curvas invitan a enlazarlas','Se calcula con el track','Sí'],['<b>Disfrute conducción SG</b>','Cómo lo pasé conduciéndola','Es mi nota personal, de 0 a 10','Sí'],['<b>Dificultad técnica</b>','Lo exigente que es en moto','Se calcula con los datos','No, se muestra aparte']])}
  <p>Por eso una carretera puede tener buena nota en curvas y haberme divertido poco, o al revés.</p>
  <details><summary>Cómo se puntúan las curvas, en detalle</summary><p>Más curvas no siempre es mejor. La nota es más alta con un número de curvas por kilómetro que permite enlazarlas a gusto: baja poco a poco si hay menos y también si hay más, porque una carretera que no para de retorcerse acaba cansando. También cuenta el tipo: las curvas medias son las que más valen; las suaves y las horquillas valen menos, sobre todo las horquillas en carretera estrecha. Un tramo largo de horquilla tras horquilla puntúa muy bajo, porque deja de ser divertido.</p></details>
  <details><summary>Cómo se calcula la dificultad técnica para moto, en detalle</summary><p>Depende de lo cerradas que son las curvas, de cuántas cerradas y horquillas hay por km y de cuántas se acumulan seguidas. La estrechez, el mal firme, la gravilla suelta (también por obras), el verdín y las curvas ciegas la aumentan, y también la vegetación cuando molesta al trazado. Las horquillas en pendiente del 7 % o más suman aparte, más de subida que de bajada y más si son estrechas, contando en el sentido de la ruta, hasta 2,5 puntos. Los tramos sin asfalto la acercan al 10, y lo alcanza con 5 km sin asfalto o cuando son la mitad del recorrido. Se mide de las dos maneras, por kilómetros y por porcentaje, y vale la mayor: así cuenta cuánto rato se va sobre pista y una carretera corta pero medio de tierra no sale como fácil. Es una regla en pruebas.</p><p>Ejemplo, en una carretera que sin la pista tendría un 6: con 2,5 km de pista en 30 km sube a 8; con 5 km, a 10; con 1 km de pista en una de 4 km, a 8.</p></details>
  <h3>Bicicleta y autocaravana</h3><ul><li><b>Bici:</b> la dureza se calcula en cada sentido según lo que sube. El tráfico cuenta mucho: además de su peso, resta 1 punto si es fluido y 2 si es denso, aunque la carretera sea preciosa.</li><li><b>Autocaravana:</b> manda el punto más estrecho. Apta desde 5,5 m de ancho, con precaución entre 4,5 y 5,5 m, con mucha precaución entre 4 y 4,5 m (la nota no pasa de 6) y no recomendada por debajo de 4 m (no pasa de 4).</li></ul>
  <h3>Datos y sensaciones</h3><p>La puntuación se calcula igual para todas las carreteras. Casi todo sale de datos y observaciones. La excepción es el disfrute conducción SG, que es mi opinión, igual que el paisaje tiene parte de apreciación. Tu experiencia puede ser distinta.</p>
  <h3>De dónde salen los datos</h3><p>Tracks GPX propios, observación en ruta, ortofoto PNOA (Instituto Geográfico Nacional), catálogo oficial de patrimonio del Principado de Asturias (CC BY 4.0) y OpenStreetMap.</p>
  </div></section>`;
}

function proyecto(){
  main.innerHTML=`<div class="franja" style="background-image:url(img/portada.jpg);background-position:center 60%"></div><section class="ancho"><div class="dosf"><img src="img/proyecto.jpg" alt="${esc(PROY.canal)} en ruta con su moto"><div><h2>${T.proyTitulo}</h2><p>${esc(PROY.presentacion)}</p></div></div></section>
  <section class="ancho"><div class="dos"><div class="caja"><h3>${T.caja1Titulo}</h3><p>${T.caja1Texto}</p></div><div class="caja"><h3>${T.caja2Titulo}</h3><p>${T.caja2Texto}</p></div></div></section>`;
}

const DET=window.DET=window.DET||{};
function detalle(r){
  return DET[r.c]?Promise.resolve(DET[r.c]):new Promise((ok,mal)=>{const s=document.createElement('script');s.src=r.det;s.onload=()=>ok(DET[r.c]);s.onerror=mal;document.head.append(s)});
}
/* grafica de radar: una punta por criterio, de 0 a 10 */
function radar(datos){
  const N=datos.length,cx=310,cy=215,R=150,p=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/N,q=R*v/10;return [cx+q*Math.cos(a),cy+q*Math.sin(a)]};
  const pol=f=>datos.map((d,i)=>p(i,f(d)).map(x=>x.toFixed(1)).join(',')).join(' ');
  return `<svg viewBox="0 0 620 430" style="width:100%;display:block">${[2,4,6,8,10].map(v=>`<polygon points="${pol(()=>v)}" fill="none" stroke="#d5d2c8"/>`).join('')}
  ${datos.map((d,i)=>{const [x,y]=p(i,10);return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#d5d2c8"/>`}).join('')}
  <polygon points="${pol(d=>d[1]||0)}" fill="#d9480f" fill-opacity=".2" stroke="#d9480f" stroke-width="3" stroke-linejoin="round"/>
  ${datos.map((d,i)=>{const [x,y]=p(i,d[1]||0),[tx,ty]=p(i,11.6),an=Math.abs(tx-cx)<20?'middle':tx>cx?'start':'end';
    return `<circle cx="${x}" cy="${y}" r="4.5" fill="#d9480f"/><text x="${tx}" y="${ty-2}" text-anchor="${an}" font-size="16" fill="#22261f">${esc(d[0])}</text><text x="${tx}" y="${ty+17}" text-anchor="${an}" font-size="18" font-weight="700" fill="#d9480f">${d[1]==null?'–':n(d[1])}</text>`}).join('')}</svg>`;
}

/* tres carreteras cercanas, por la menor distancia en linea recta entre los dos trazados. Entre las que estan al lado (menos de 1 km), las de mejor nota */
function cercanas(r){
  const k=Math.cos(r.linea[0][0]*Math.PI/180);
  const lejos=o=>{let m=Infinity;for(const a of r.linea)for(const b of o.linea){const x=(a[1]-b[1])*k,y=a[0]-b[0],d=x*x+y*y;if(d<m)m=d}return Math.sqrt(m)*111.2};
  return R.filter(o=>o!==r).map(o=>[o,lejos(o)]).sort((a,b)=>(a[1]<1&&b[1]<1)?b[0].moto-a[0].moto:a[1]-b[1]).slice(0,3);
}
function vecinas(r){
  const orden=[...R].sort((a,b)=>a.cap-b.cap),i=orden.indexOf(r),cerca=cercanas(r);
  const paso=(o,t,c)=>o?`<a class="${c}" href="${enlace(o)}"><small>${t}</small>${placa(o)}<span>${esc(o.n)}</span></a>`:'';
  return (cerca.length?`<section class="ancho"><h2>Cerca de esta</h2><p class="sub">Para alargar la ruta. La distancia es en línea recta; «al lado» es a menos de 1 km.</p><div>${cerca.map(([o,d])=>tira(o,d<1?'al lado':'a '+n(d,0)+' km')).join('')}</div></section>`:'')
    +(orden.length>1?`<nav class="ancho pasos" aria-label="Otros capítulos">${paso(orden[i-1],'← Capítulo anterior','ant')}${paso(orden[i+1],'Capítulo siguiente →','sig')}</nav>`:'');
}
function ficha(r){
  const g=r.g;
  main.innerHTML=`<section class="ancho" style="padding-top:32px"><div class="cab"><div>${placa(r)}<h1>${esc(r.n)}</h1><p>Capítulo ${r.cap} · ${esc(r.clase)}${r.fecha?' · recorrida en '+esc(r.fecha):''}<br>${esc(r.sentido)}</p><div class="notaza"><b class="num">${n(r.moto)}</b><div>${chapa(r)}<small>en moto, puesto ${r.puesto[0]} de ${r.puesto[1]}<br>contando los capítulos 1 a ${r.cap}</small></div></div>${r.yt?'<p class="ojo">¿En el vídeo sale otra nota? <b>Vale la de aquí.</b> <a href="#/puntuacion">Por qué</a></p>':''}</div>
  ${r.yt?`<a class="video" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${esc(r.yt)}"${mini(r)}><span>▶ Ver el vídeo en YouTube</span></a>`:''}</div></section>
  <section class="ancho" style="padding-top:24px"><p class="aviso">${T.fichaAviso} ${r.fecha?'Observada en '+esc(r.fecha)+'; '+T.fichaFecha[0].toLowerCase()+T.fichaFecha.slice(1):T.fichaFecha} <a href="#/puntuacion">Cómo puntúo</a></p></section>
  <section class="ancho" style="padding-top:16px">${cifras([[n(g.disfrute),'disfrute conducción SG'],[n(g.dificultad),'dificultad técnica'],[n(r.km),'kilómetros'],['+'+n(r.asc,0),'metros de subida'],['−'+n(r.desc,0),'metros de bajada'],[n(g.anchura),'metros de anchura'],[n(g.curvasKm),'curvas por km']])}</section>
  <section class="ancho"><h2>El recorrido</h2><p class="sub">Elige qué quieres ver en el mapa. Pasa el cursor o el dedo por el perfil para situar cada punto.</p>
  <div class="modos" id="modos"><button class="boton on" data-m="pend">Pendiente</button><button class="boton" data-m="firme">Firme</button><button class="boton" data-m="riesgo">Riesgos</button>${r.pag?'<button class="boton" id="comparte" style="margin-left:auto">Compartir esta ficha</button>':''}<a class="boton"${r.pag?'':' style="margin-left:auto"'} href="${esc(r.gpx)}" download>Descargar el track (GPX)</a></div>
  <div id="mapa"></div><div class="ley" id="ley"></div><div class="caja cperfil"><div id="lee">Perfil de altitud</div><div id="perfil">Cargando el recorrido…</div></div><div id="curvas"></div></section>
  <section class="ancho"><h2>Puntuación</h2><p class="sub">Doce criterios de 0 a 10 y una nota distinta según cómo viajes. <a href="#/puntuacion">Cómo puntúo</a></p>
  <div class="caja viajas"><h3>Según cómo viajes</h3>${Object.entries(g.perfiles).map(([k,v])=>`<div class="crit"><span>${esc(k)}</span><i><s style="width:${(v||0)*10}%"></s></i><b>${n(v)}</b></div>`).join('')}</div>
  <div class="radares"><div class="caja"><h3>Criterios</h3>${radar(Object.entries(g.notas))}</div><div class="caja"><h3>Nota de cada criterio</h3>${Object.entries(g.notas).map(([k,v])=>`<div class="crit"><span>${esc(k)}</span><i><s style="width:${v*10}%"></s></i><b>${n(v)}</b></div>`).join('')}</div></div></section>
  <section class="ancho"><h2>Qué ver y qué vigilar</h2><p class="sub">En el sentido de la marcha, por punto kilométrico.</p><div class="dos"><div class="caja"><h3>Puertos, miradores y patrimonio</h3><table id="ver"></table></div><div class="caja"><h3>Precauciones y servicios</h3><table id="ojo"></table></div></div>${r.obs?`<div class="caja" style="margin-top:20px"><h3>Observaciones</h3><p>${esc(r.obs)}</p></div>`:''}</section>${vecinas(r)}`;
  if(r.pag)$('comparte').onclick=async e=>{
    const b=e.currentTarget,url=new URL(r.pag,location.href.split('#')[0]).href;
    if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:r.c+' · '+r.n,url})}catch(_){}return}
    try{await navigator.clipboard.writeText(url);b.textContent='Enlace copiado';setTimeout(()=>b.textContent='Compartir esta ficha',2500)}catch(_){prompt('Copia este enlace:',url)}
  };
  const aqui=location.hash;
  detalle(r).then(d=>{if(location.hash===aqui)recorrido(r,d)}).catch(()=>{if($('perfil'))$('perfil').textContent='No se ha podido cargar el recorrido. Recarga la página.'});
}

function recorrido(r,d){
  const P=d.pts,km=P[P.length-1][0];
  const en=k=>{let a=0,b=P.length-1;while(a<b){const c=(a+b)>>1;P[c][0]<k?a=c+1:b=c}return a};
  const pend=i=>{const a=P[en(P[i][0]-.15)],b=P[en(P[i][0]+.15)];return b[0]>a[0]?(b[3]-a[3])/((b[0]-a[0])*10):0};
  const colP=p=>{p=Math.abs(p);return p<3?'#4f7d5c':p<6?'#c2a23a':p<9?'#c9702e':'#a5392c'};
  const trozos=P.slice(1).map((q,i)=>({a:P[i],b:q,col:colP(pend(i))}));
  const mapa=L.map('mapa',{scrollWheelZoom:false});baseMapa(mapa);
  mapa.fitBounds(L.latLngBounds(P.map(p=>[p[1],p[2]])),{padding:[25,25]});
  const capa=L.layerGroup().addTo(mapa),fijos=L.layerGroup().addTo(mapa);
  const tramo=(i,f)=>P.slice(en(i),en(f)+1).map(p=>[p[1],p[2]]);
  const punto=(k,col,txt)=>{const p=P[en(k)];L.circleMarker([p[1],p[2]],{radius:7,color:'#fff',weight:2,fillColor:col,fillOpacity:1}).bindTooltip(`km ${n(k)} · ${esc(txt)}`).addTo(fijos)};
  punto(0,'#1e2b25','Inicio');punto(km,'#1e2b25','Fin');(d.puertos||[]).forEach(([k,t])=>punto(k,'#7a4fa0',t));d.miradores.forEach(([k,t])=>punto(k,'#2f6db5',t));d.cultura.forEach(([k,t])=>punto(k,'#a8842f',t));
  const CUR={suave:'Suaves',media:'Medias',cerrada:'Cerradas',horquilla:'Horquillas'};
  $('curvas').innerHTML=`<h3 style="margin:20px 0 8px">${d.curvas.length} curvas</h3>`+cifras(Object.entries(CUR).map(([t,nom])=>[d.curvas.filter(c=>(CUR[c[2]]?c[2]:'media')===t).length,nom.toLowerCase()]));
  const COLF={10:'#4f7d5c',8:'#86a35b',6:'#c2a23a',4:'#c9702e',2:'#a5392c',1:'#6d2b22'};
  const extra=[...((d.puertos||[]).length?[['#7a4fa0','Puerto']]:[]),...(d.miradores.length?[['#2f6db5','Mirador']]:[]),...(d.cultura.length?[['#a8842f','Patrimonio']]:[])];
  const ley=a=>$('ley').innerHTML=[...a,...extra].map(([c,t])=>`<span><i style="background:${c}"></i>${esc(t)}</span>`).join('');
  const base=(col='#1e2b25')=>L.polyline(P.map(p=>[p[1],p[2]]),{color:col,weight:4,opacity:.85}).addTo(capa);
  const ver={
    pend(){trozos.forEach(t=>L.polyline([[t.a[1],t.a[2]],[t.b[1],t.b[2]]],{color:t.col,weight:5}).addTo(capa));ley([['#4f7d5c','menos del 3 %'],['#c2a23a','3 a 6 %'],['#c9702e','6 a 9 %'],['#a5392c','9 % o más']])},
    firme(){const g=d.firme.general;base(g?COLF[g[1]]:'#8a8f88');d.firme.tramos.forEach(([i,f,t,v])=>L.polyline(tramo(i,f),{color:COLF[v]||'#8a8f88',weight:6}).bindTooltip(esc(t)).addTo(capa));
      const usados=new Map(d.firme.tramos.map(t=>[t[2],COLF[t[3]]]));if(g)usados.set(g[0],COLF[g[1]]);ley([...usados].map(([t,c])=>[c,t]))},
    riesgo(){base();d.riesgos.forEach(([i,f,t])=>L.polyline(tramo(i,f),{color:'#a5392c',weight:8,opacity:.8}).bindTooltip(esc(t)).addTo(capa));ley([['#a5392c',[...new Set(d.riesgos.map(x=>x[2]))].join(', ')||'Sin riesgos anotados']])}};
  const elegir=m=>{capa.clearLayers();ver[m]();fijos.eachLayer(l=>l.bringToFront())};
  document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x===b));elegir(b.dataset.m)});
  elegir('pend');
  const guia=L.circleMarker([P[0][1],P[0][2]],{radius:9,color:'#1e2b25',weight:3,fillColor:'#fff',fillOpacity:1});
  function perfil(){
    const an=Math.max(320,$('perfil').clientWidth),H=an<600?190:240,al=P.map(p=>p[3]).filter(a=>a!=null);
    let mn=Math.floor(Math.min(...al)/100)*100,mx=Math.ceil(Math.max(...al)/100)*100;if(mx-mn<200)mx=mn+200;
    const x=k=>46+k/km*(an-70),y=a=>H-24-(a-mn)/(mx-mn)*(H-56),paso=mx-mn>1000?400:mx-mn>500?200:100;
    let s='';for(let a=mn;a<=mx;a+=paso)s+=`<line x1="46" x2="${an-24}" y1="${y(a)}" y2="${y(a)}" stroke="#e2ded4"/><text x="0" y="${y(a)+4}">${a} m</text>`;
    trozos.forEach(t=>s+=`<polygon points="${x(t.a[0])},${H-24} ${x(t.a[0])},${y(t.a[3])} ${x(t.b[0])+.6},${y(t.b[3])} ${x(t.b[0])+.6},${H-24}" fill="${t.col}" fill-opacity=".75"/>`);
    d.riesgos.forEach(([i,f])=>s+=`<rect x="${x(i)}" y="${H-22}" width="${Math.max(2,x(f)-x(i))}" height="4" fill="#a5392c"/>`);
    const pk=km>60?20:km>25?10:km>10?5:km>4?2:1;for(let k=0;k<=km;k+=pk)s+=`<text x="${x(k)}" y="${H-4}" text-anchor="middle">${k} km</text>`;
    (d.puertos||[]).forEach(([k,t])=>{const c=Math.min(k,km),px=x(c),py=y(P[en(c)][3]),w=t.length*3.6,a=px<w+50?'start':px>an-w-28?'end':'middle';
      s+=`<circle cx="${px}" cy="${py}" r="4.5" fill="#7a4fa0" stroke="#fff" stroke-width="1.5"/><text x="${px}" y="${Math.max(12,py-9)}" text-anchor="${a}" font-weight="700" style="fill:#5d3480;stroke:#fff;stroke-width:3;paint-order:stroke">${esc(t)}</text>`});
    $('perfil').innerHTML=`<svg viewBox="0 0 ${an} ${H}" font-size="12" fill="#6c7169">${s}<line id="cur" y1="6" y2="${H-24}" stroke="#22261f" visibility="hidden"/></svg>`;
    const svg=$('perfil').firstChild,cur=svg.querySelector('#cur');
    svg.onpointermove=svg.onpointerdown=e=>{const b=svg.getBoundingClientRect(),px=(e.clientX-b.left)*an/b.width,i=en(Math.max(0,Math.min(km,(px-46)/(an-70)*km))),p=P[i];
      cur.setAttribute('x1',x(p[0]));cur.setAttribute('x2',x(p[0]));cur.setAttribute('visibility','visible');guia.setLatLng([p[1],p[2]]).addTo(mapa);
      $('lee').textContent=`km ${n(p[0])} · ${n(p[3],0)} m de altitud · pendiente ${n(pend(i))} %`};
  }
  perfil();addEventListener('resize',perfil);
  limpiar.push(()=>{mapa.remove();removeEventListener('resize',perfil)});
  const limpio=t=>t==='Mirador sin nombre'?'Mirador':t;
  const filas=a=>a.sort((x,y)=>x[0]-y[0]).map(([,a,b])=>`<tr><td class="km">${a}</td><td class="izq">${esc(limpio(b))}</td></tr>`).join('');
  $('ver').innerHTML=filas([...(d.puertos||[]),...d.miradores,...d.cultura].map(([k,t])=>[k,'km '+n(k),t]))||'<tr><td class="izq">No hay ninguno anotado en esta carretera.</td></tr>';
  const fila=(a,b)=>`<tr><td class="km">${a}</td><td class="izq">${b}</td></tr>`,g=r.g;
  $('ojo').innerHTML=filas(d.riesgos.map(([i,f,t])=>[i,`km ${n(i)} a ${n(f)}`,t]))+(d.pueblos.length?fila('Pueblos',d.pueblos.length>12?`${d.pueblos.length} travesías de pueblo a lo largo del recorrido`:`${d.pueblos.length===1?'1 travesía, en el km':d.pueblos.length+' travesías, en los km'} ${d.pueblos.map(p=>n(p)).join(' · ')}`):'')+
    (g.durezaIda?fila('Bici',`Dureza de ida: ${esc(g.durezaIda.toLowerCase())}${g.durezaVuelta?' · de vuelta: '+esc(g.durezaVuelta.toLowerCase()):''}`):'')+(g.autocaravana?fila('Autocaravana',`${esc(g.autocaravana.toLowerCase())}`):'')+
    (r.servicios?fila('Servicios',esc(r.servicios)):'');
}

const VISTAS={inicio,rutas,clasificacion,puntuacion,proyecto};
function ir(){
  limpiar.forEach(f=>f());limpiar=[];
  const [,v='inicio',c]=location.hash.split('/');
  const r=v==='ficha'&&R.find(x=>x.c===decodeURIComponent(c||''));
  document.querySelectorAll('[data-v]').forEach(a=>a.classList.toggle('act',a.dataset.v===(r?'rutas':v)));
  document.title=r?`${r.c} ${r.n} · ${PROY.canal}`:PROY.titulo;
  if(r)ficha(r);else (VISTAS[v]||inicio)();
  scrollTo(0,0);
}
/* la banda de arriba: su texto, su color y sus fechas se eligen en «Tu proyecto». La letra, clara u oscura, la que mejor se lea */
function banda(b){
  const x=new Date(),hoy=[x.getFullYear(),x.getMonth()+1,x.getDate()].map(v=>String(v).padStart(2,'0')).join('-');
  if(!b||b.desde&&hoy<b.desde||b.hasta&&hoy>b.hasta)return;
  const [r,g,a]=[1,3,5].map(i=>{const v=parseInt(b.color.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}),L=.2126*r+.7152*g+.0722*a;
  main.insertAdjacentHTML('beforebegin',`<div class="banda" role="note" style="background-color:${esc(b.color)};color:${(L+.05)/.078>1.05/(L+.05)?'#22322b':'#fff'}${b.color==='#f2c94c'?';border-color:#c98a12':''}">${b.titulo?`<b>${esc(b.titulo)}</b>`:''}${b.mensaje?`<span>${esc(b.mensaje)}</span>`:''}</div>`);
}
banda(PROY.banda);
addEventListener('hashchange',ir);ir();
})();
