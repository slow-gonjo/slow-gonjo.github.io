(function(){
'use strict';
const W=window.WEB,PROY=W.proyecto,R=W.rutas,main=document.querySelector('main'),$=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const n=(x,d=1)=>x==null||x===''?'–':Number(x).toLocaleString('es-ES',{maximumFractionDigits:d,useGrouping:'always'});
const recom=v=>W.rec.find(x=>v>=x[1])||W.rec[W.rec.length-1];
R.forEach(r=>{r.rec=recom(r.g.moto);r.moto=r.g.moto;r.div=r.g.disfrute;r.tec=r.g.dificultad});
/* con la misma nota va delante la que tenga mejor nota global, como en los videos */
const desempate=(a,b)=>b.moto-a.moto||(b.g.perfiles.Global||0)-(a.g.perfiles.Global||0)||(a.c<b.c?-1:1);
const porNota=[...R].sort(desempate),ULTIMO=Math.max(0,...R.map(r=>r.cap));
const chapa=r=>`<span class="rec" style="background:${r.rec[2]}">${esc(r.rec[0])}</span>`;
const enlace=r=>'#/ficha/'+encodeURIComponent(r.c);
const mini=r=>r.yt?` style="background-image:url(https://i.ytimg.com/vi/${esc(r.yt)}/hqdefault.jpg)"`:'';
const tarjeta=r=>`<a class="t" href="${enlace(r)}"><div class="mini"${mini(r)}></div><div class="tx">${chapa(r)}<h3>${esc(r.c)} · ${esc(r.n)}</h3><small>Cap. ${r.cap} · ${n(r.km)} km · moto ${n(r.moto)} · disfrute SG ${n(r.div)}</small></div></a>`;
const baseMapa=m=>L.tileLayer('https://www.ign.es/wmts/ign-base?layer=IGNBaseTodo&style=default&tilematrixset=GoogleMapsCompatible&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image/png&TileMatrix={z}&TileCol={x}&TileRow={y}',{maxZoom:18,attribution:'© Instituto Geográfico Nacional'}).addTo(m);
const cifras=a=>`<div class="cifras">${a.map(([v,t])=>`<div><b>${v}</b><span>${t}</span></div>`).join('')}</div>`;
let limpiar=[];
/* los textos que se cambian en «Tu proyecto» */
const T=Object.fromEntries(Object.entries(PROY.textos).map(([k,v])=>[k,esc(v)]));

function inicio(){
  const mejores=porNota.filter(r=>r.rec[0]===W.rec[0][0]);
  const destacadas=mejores.length?mejores:porNota.slice(0,3);
  const ultimas=[...R].sort((a,b)=>b.cap-a.cap).slice(0,3);
  main.innerHTML=`<header class="hero"><div><span class="ante" style="color:#e9cf8a">${PROY.zona?esc(PROY.zona[0].toUpperCase()+PROY.zona.slice(1))+' en moto':'En moto'}</span><h1>${T.heroTitulo}</h1><p>${T.heroTexto}</p><a class="boton" href="#/rutas">${T.heroBoton}</a></div></header>
  <section class="ancho">${cifras([[R.length,'carreteras publicadas'],[n(R.reduce((a,r)=>a+r.km,0),0),'kilómetros puntuados'],[mejores.length,esc(W.rec[0][0].toLowerCase())+'s'],[n(Math.round(R.reduce((a,r)=>a+r.km*(r.g.curvasKm||0),0)/100)*100,0),'curvas, aproximadamente']])}</section>
  <section class="ancho"><span class="ante">${T.mejoresAntes}</span><h2>${mejores.length?esc(W.rec[0][0])+'s':'Mejor puntuadas'}</h2><p class="sub">${T.mejoresTexto}</p><div class="tarjetas">${destacadas.map(tarjeta).join('')}</div></section>
  <section class="ancho"><span class="ante">${T.ultimasAntes}</span><h2>${T.ultimasTitulo}</h2><p class="sub">${T.ultimasTexto}</p><div class="tarjetas">${ultimas.map(tarjeta).join('')}</div></section>`;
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
    $('lista').innerHTML=v.map(r=>`<a href="${enlace(r)}" data-c="${esc(r.c)}"><b>${esc(r.c)}</b> ${chapa(r)}<small>${esc(r.n)}</small><small>Cap. ${r.cap} · ${n(r.km)} km · moto ${n(r.moto)}</small></a>`).join('')||'<a>No hay ninguna ruta que coincida</a>';
    lineas.forEach(l=>l.remove());v.forEach(r=>lineas.get(r.c).addTo(mapa));
    $('lista').querySelectorAll('[data-c]').forEach(a=>{const l=lineas.get(a.dataset.c);a.onmouseenter=()=>{l.setStyle({weight:8});l.bringToFront()};a.onmouseleave=()=>l.setStyle({weight:4})});
  };
  $('bus').oninput=pintar;$('cla').onchange=pintar;$('ord').onchange=pintar;pintar();
}

const F={rec:'',cla:'',km:'',dif:'',hasta:'',perfil:'Moto',col:'nota',s:-1};
function clasificacion(){
  const clases=[...new Set(R.map(r=>r.clase).filter(Boolean))].sort(),perfiles=[...new Set(R.flatMap(r=>Object.keys(r.g.perfiles)))];
  const sel=(id,primero,ops)=>`<select id="${id}">${primero?`<option value="">${primero}</option>`:''}${ops.map(([v,t])=>`<option value="${esc(v)}" ${F[id]===v?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
  main.innerHTML=`<section class="ancho" style="padding-top:32px"><h2>Clasificación</h2><p class="sub">Elige tu ruta: filtra, ordena pulsando los títulos y pulsa una fila para ver la ficha. Para ver la clasificación de un capítulo, con esa carretera y las anteriores, elígelo en «Hasta el capítulo».</p>
  <div class="filtros"><span>Puntuar como</span>${sel('perfil','',perfiles.map(p=>[p,p]))}${sel('hasta',`Hasta el último capítulo (${ULTIMO})`,[...R].filter(r=>r.cap<ULTIMO).sort((a,b)=>b.cap-a.cap).map(r=>[String(r.cap),`Hasta el capítulo ${r.cap} · ${r.c}`]))}${sel('rec','Cualquier recomendación',W.rec.map(x=>[x[0],x[0]]))}${sel('cla','Todas las categorías',clases.map(c=>[c,c]))}${sel('km','Cualquier longitud',[['c','Menos de 10 km'],['m','De 10 a 25 km'],['l','Más de 25 km']])}${sel('dif','Cualquier dificultad',[['f','Fácil (menos de 4)'],['m','Media (de 4 a 7)'],['d','Alta (7 o más)']])}<button class="boton" id="quitar">Quitar filtros</button><span id="cuantas"></span></div><div class="tabla"><table></table></div></section>`;
  const pintar=()=>{
    const nota=r=>r.g.perfiles[F.perfil];
    const rango={c:k=>k<10,m:k=>k>=10&&k<=25,l:k=>k>25},dif={f:d=>d<4,m:d=>d>=4&&d<7,d:d=>d>=7};
    const cuentan=R.filter(r=>!F.hasta||r.cap<=+F.hasta),orden=[...cuentan].sort((a,b)=>nota(b)-nota(a)||desempate(a,b)),puesto=new Map(orden.map((r,i)=>[r.c,i+1]));
    const COL=[['puesto','Puesto',r=>puesto.get(r.c),''],['c','Carretera',r=>r.c,'izq'],['rec','Recomendación',r=>r.moto,'sec'],['nota',F.perfil,nota,''],['div','Disfrute conducción SG',r=>r.div,''],['tec','Dificultad',r=>r.tec,'sec'],['km','km',r=>r.km,'sec']];
    const val=(COL.find(c=>c[0]===F.col)||COL[3])[2];
    const v=cuentan.filter(r=>(!F.rec||r.rec[0]===F.rec)&&(!F.cla||r.clase===F.cla)&&(!F.km||rango[F.km](r.km))&&(!F.dif||(r.tec!=null&&dif[F.dif](r.tec)))).sort((a,b)=>F.s*String(val(a)??'').localeCompare(String(val(b)??''),'es',{numeric:true})||puesto.get(a.c)-puesto.get(b.c));
    $('cuantas').textContent=v.length+' carreteras';
    main.querySelector('table').innerHTML=`<thead><tr>${COL.map(([k,t,,cl])=>`<th class="${cl}" data-k="${k}">${esc(t)} ${F.col===k?(F.s>0?'▲':'▼'):''}</th>`).join('')}</tr></thead><tbody>${v.map(r=>`<tr data-h="${enlace(r)}"><td>${puesto.get(r.c)}</td><td class="izq"><a href="${enlace(r)}"><b>${esc(r.c)}</b></a><br><small>${esc(r.n)}</small></td><td class="sec">${chapa(r)}</td><td><b>${n(nota(r))}</b></td><td>${n(r.div)}</td><td class="sec">${n(r.tec)}</td><td class="sec">${n(r.km)}</td></tr>`).join('')}</tbody>`;
    main.querySelectorAll('th').forEach(th=>th.onclick=()=>{const k=th.dataset.k;F.s=F.col===k?-F.s:(k==='puesto'||k==='c'?1:-1);F.col=k;pintar()});
    main.querySelectorAll('tbody tr').forEach(tr=>tr.onclick=()=>location.hash=tr.dataset.h);
  };
  ['perfil','hasta','rec','cla','km','dif'].forEach(id=>$(id).onchange=e=>{F[id]=e.target.value;pintar()});
  $('quitar').onclick=()=>{Object.assign(F,{rec:'',cla:'',km:'',dif:'',hasta:'',perfil:'Moto',col:'nota',s:-1});clasificacion()};
  pintar();
}

function puntuacion(){
  const t=(cab,filas)=>`<table><tr>${cab.map(c=>`<th>${c}</th>`).join('')}</tr>${filas.map(f=>`<tr>${f.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
  main.innerHTML=`<div class="franja" style="background-image:url(img/montana.jpg);background-position:center 72%"></div><section class="ancho"><div class="texto"><span class="ante">Sistema SG2</span><h2>Cómo puntúo las carreteras</h2>
  <p>Puntúo cada carretera de 1 a 10 en doce criterios y con ellos calculo una nota distinta según cómo viajes.</p>
  <h3>Un sistema semiautomático</h3><p>Parte de los datos los calcula un programa y parte son observaciones mías.</p>${t(['Origen','Qué datos'],[['Calculado a partir del track y revisado','Longitud, desnivel, pendientes, curvas y su nota, y dificultad técnica'],['Obtenido de mapas y catálogos oficiales y revisado','Anchura, patrimonio, travesías de pueblo y servicios'],['Observado al recorrer la carretera','Firme, limpieza, paisaje, tráfico, riesgos y disfrute conducción SG']])}
  <h3>Antes de salir, ten en cuenta</h3><ul><li><b>Puede haber errores.</b> El track, los mapas y la detección automática no son exactos.</li><li><b>Cada ficha refleja una fecha.</b> Indica cuándo se recorrió la carretera; el firme, la vegetación, las obras, el tráfico y los servicios pueden haber cambiado desde entonces.</li><li><b>No es una guía de seguridad.</b> Sirve para comparar rutas. Conduce según lo que veas en cada momento.</li></ul>
  <p>Si detectas un dato equivocado, cuéntamelo en los comentarios del vídeo.</p>
  <h3>Qué significa cada recomendación</h3><p>Sale de la nota de moto.</p>${t(['Recomendación','Nota de moto'],W.rec.map((x,i)=>[`<span class="rec" style="background:${x[2]}">${esc(x[0])}</span>`,!i?n(x[1])+' o más':i<W.rec.length-1?'de '+n(x[1])+' a '+n(W.rec[i-1][1]-.1):'menos de '+n(W.rec[i-1][1])]))}
  <h3>Los doce criterios</h3>${t(['Criterio','Cómo se obtiene'],[['Curvas','Sale sola de las curvas por kilómetro que detecta el track'],['Paisaje','Observación en ruta, miradores, puntos destacados y monumentos naturales a menos de 500 m'],['Firme','Estado del asfalto, por tramos'],['Fluidez','Kilómetros sin pueblos, semáforos, stops u obras'],['Tranquilidad','Tráfico observado'],['Cultura','Elementos protegidos en proporción a la longitud'],['Servicios','2 puntos por cada tipo de servicio disponible'],['Seguridad','10 menos los riesgos, según la parte de carretera afectada; ganado y fauna restan la mitad'],['Limpieza','Márgenes y calzada, por tramos'],['Anchura','Metros de calzada, por tramos'],['Desnivel','Metros de subida y bajada por km'],['Disfrute conducción SG',`Sensaciones ${esc(PROY.canal)}. ${esc(PROY.nota)}, de 0 a 10: cómo se disfruta conduciéndola, al margen del firme, la anchura y la dificultad`]])}
  <p>Cuando algo cambia a lo largo de la carretera, la nota es la media según los kilómetros de cada tramo.</p>
  <h3>Curvas, dificultad y disfrute conducción SG: no son lo mismo</h3>${t(['Dato','Qué dice','De dónde sale','¿Cuenta en la nota de moto?'],[['<b>Curvas</b>','Cuánto gira la carretera','Se calcula con el track','Sí'],['<b>Disfrute conducción SG</b>','Cómo lo pasé conduciéndola','Es mi nota personal, de 0 a 10','Sí'],['<b>Dificultad técnica</b>','Lo exigente que es en moto','Se calcula con los datos','No, se muestra aparte']])}
  <p>Por eso una carretera puede tener muchas curvas y haberme divertido poco, o al revés.</p>
  <h3>Dificultad técnica para moto</h3><p>Depende de lo cerradas que son las curvas, de cuántas cerradas y horquillas hay por km y de cuántas se acumulan seguidas. La estrechez, el mal firme, la gravilla suelta (también por obras), el verdín y las curvas ciegas la aumentan, y también la vegetación cuando molesta al trazado. Las horquillas en pendiente del 7 % o más suman aparte, más de subida que de bajada y más si son estrechas, contando en el sentido de la ruta, hasta 2,5 puntos. Los tramos sin asfalto la acercan al 10, y lo alcanza con 5 km sin asfalto o cuando son la mitad del recorrido. Se mide de las dos maneras, por kilómetros y por porcentaje, y vale la mayor: así cuenta cuánto rato se va sobre pista y una carretera corta pero medio de tierra no sale como fácil. Es una regla en pruebas.</p><p>Ejemplo, en una carretera que sin la pista tendría un 6: con 2,5 km de pista en 30 km sube a 8; con 5 km, a 10; con 1 km de pista en una de 4 km, a 8.</p>
  <h3>Bicicleta y autocaravana</h3><ul><li><b>Bici:</b> la dureza se calcula en cada sentido según lo que sube.</li><li><b>Autocaravana:</b> apta desde 5,5 m de ancho, con precaución entre 4,5 y 5,5 m y no recomendada por debajo.</li></ul>
  <h3>Datos y sensaciones</h3><p>La puntuación se calcula igual para todas las carreteras. Casi todo sale de datos y observaciones. La excepción es el disfrute conducción SG, que es mi opinión, igual que el paisaje tiene parte de apreciación. Tu experiencia puede ser distinta.</p>
  <h3>De dónde salen los datos</h3><p>Tracks GPX propios, observación en ruta, ortofoto PNOA (Instituto Geográfico Nacional), catálogo oficial de patrimonio del Principado de Asturias (CC BY 4.0) y OpenStreetMap.</p>
  ${W.antiguas?'<h3>El sistema anterior</h3><p>En los capítulos 1 a '+W.antiguas+' puedes consultar además, durante un tiempo, la ficha antigua que acompañó a cada vídeo. Sus notas no son comparables con las actuales.</p>':''}</div></section>`;
}

function proyecto(){
  main.innerHTML=`<section class="ancho"><div class="dosf"><img src="img/proyecto.jpg" alt="${esc(PROY.canal)} en ruta con su moto"><div><span class="ante">El proyecto</span><h2>${T.proyTitulo}</h2><p>${esc(PROY.presentacion)}</p></div></div></section>
  <section class="ancho"><div class="dos"><div class="caja"><h3>${T.caja1Titulo}</h3><p>${T.caja1Texto}</p></div><div class="caja"><h3>${T.caja2Titulo}</h3><p>${T.caja2Texto}</p></div></div></section>`;
}

const acentos=t=>String(t).replace('Conservacion','Conservación').replace('Senalizacion','Señalización').replace(' via',' vía').replace('Tecnica','Técnica').replace('trafico','tráfico').replace('Interes','Interés').replace('conduccion','conducción');
const DET=window.DET=window.DET||{};
function detalle(r){
  return DET[r.c]?Promise.resolve(DET[r.c]):new Promise((ok,mal)=>{const s=document.createElement('script');s.src=r.det;s.onload=()=>ok(DET[r.c]);s.onerror=mal;document.head.append(s)});
}
/* grafica de radar: una punta por criterio o perfil, de 0 a 10 */
function radar(datos){
  const N=datos.length,cx=310,cy=215,R=150,p=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/N,q=R*v/10;return [cx+q*Math.cos(a),cy+q*Math.sin(a)]};
  const pol=f=>datos.map((d,i)=>p(i,f(d)).map(x=>x.toFixed(1)).join(',')).join(' ');
  return `<svg viewBox="0 0 620 430" style="width:100%;display:block">${[2,4,6,8,10].map(v=>`<polygon points="${pol(()=>v)}" fill="none" stroke="#d5d2c8"/>`).join('')}
  ${datos.map((d,i)=>{const [x,y]=p(i,10);return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#d5d2c8"/>`}).join('')}
  <polygon points="${pol(d=>d[1]||0)}" fill="#a8842f" fill-opacity=".3" stroke="#a8842f" stroke-width="3" stroke-linejoin="round"/>
  ${datos.map((d,i)=>{const [x,y]=p(i,d[1]||0),[tx,ty]=p(i,11.6),an=Math.abs(tx-cx)<20?'middle':tx>cx?'start':'end';
    return `<circle cx="${x}" cy="${y}" r="4.5" fill="#a8842f"/><text x="${tx}" y="${ty-2}" text-anchor="${an}" font-size="16" fill="#22261f">${esc(d[0])}</text><text x="${tx}" y="${ty+17}" text-anchor="${an}" font-size="18" font-weight="700" fill="#a8842f">${d[1]==null?'–':n(d[1])}</text>`}).join('')}</svg>`;
}

function ficha(r){
  const g=r.g;
  main.innerHTML=`<section class="ancho" style="padding-top:32px"><div class="cab"><div><span class="ante">Capítulo ${r.cap} · ${esc(r.clase)}</span><h1>${esc(r.c)} · ${esc(r.n)}</h1><p>${esc(r.sentido)}${r.fecha?' · recorrida en '+esc(r.fecha):''}</p><p style="margin-top:14px">${chapa(r)} <span style="color:var(--suave)">puesto ${r.puesto[0]} de ${r.puesto[1]} en moto, contando los capítulos 1 a ${r.cap}</span></p>
  ${r.antigua?'<p style="margin-top:14px"><button class="boton" id="vera">Ver ficha antigua</button></p>':''}</div>
  ${r.yt?`<a class="video" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${esc(r.yt)}"${mini(r)}><span>▶ Ver el vídeo en YouTube</span></a>`:''}</div><div id="antigua"></div></section>
  <section class="ancho" style="padding-top:24px"><p class="aviso">${T.fichaAviso} ${r.fecha?'Observada en '+esc(r.fecha)+'; '+T.fichaFecha[0].toLowerCase()+T.fichaFecha.slice(1):T.fichaFecha} <a href="#/puntuacion">Cómo puntúo</a></p></section>
  <section class="ancho" style="padding-top:16px">${cifras([[n(g.moto),'nota moto'],[n(g.disfrute),'disfrute conducción SG'],[n(g.dificultad),'dificultad técnica'],[n(r.km),'kilómetros'],['+'+n(r.asc,0),'metros de subida'],['−'+n(r.desc,0),'metros de bajada'],[n(g.anchura),'metros de anchura'],[n(g.curvasKm),'curvas por km']])}</section>
  <section class="ancho"><h2>El recorrido</h2><p class="sub">Elige qué quieres ver en el mapa. Pasa el cursor o el dedo por el perfil para situar cada punto.</p>
  <div class="modos" id="modos"><button class="boton on" data-m="pend">Pendiente</button><button class="boton" data-m="firme">Firme</button><button class="boton" data-m="riesgo">Riesgos</button><a class="boton" style="margin-left:auto" href="${esc(r.gpx)}" download>Descargar el track (GPX)</a></div>
  <div id="mapa"></div><div class="ley" id="ley"></div><div id="curvas"></div><div class="caja" style="margin-top:20px"><div id="lee">Perfil de altitud</div><div id="perfil">Cargando el recorrido…</div></div></section>
  <section class="ancho"><h2>Puntuación</h2><p class="sub">Doce criterios de 0 a 10 y una nota distinta según cómo viajes. <a href="#/puntuacion">Cómo puntúo</a></p>
  <div class="radares"><div class="caja"><h3>Criterios</h3>${radar(Object.entries(g.notas))}</div><div class="caja"><h3>Notas según cómo viajes</h3>${radar(Object.entries(g.perfiles))}</div></div>
  <div class="dos"><div class="caja">${Object.entries(g.notas).map(([k,v])=>`<div class="crit"><span>${esc(k)}</span><i><s style="width:${v*10}%"></s></i><b>${n(v)}</b></div>`).join('')}</div><div class="caja"><table>${Object.entries(g.perfiles).map(([k,v])=>`<tr><td>${esc(k)}</td><td><b>${n(v)}</b></td></tr>`).join('')}</table></div></div></section>
  <section class="ancho"><h2>Qué ver y qué vigilar</h2><p class="sub">En el sentido de la marcha, por punto kilométrico.</p><div class="dos"><div class="caja"><h3>Puertos, miradores y patrimonio</h3><table id="ver"></table></div><div class="caja"><h3>Precauciones y servicios</h3><table id="ojo"></table></div></div>${r.obs?`<div class="caja" style="margin-top:20px"><h3>Observaciones</h3><p>${esc(r.obs)}</p></div>`:''}</section>`;
  if(r.antigua){$('vera').onclick=()=>{const z=$('antigua');if(z.innerHTML){z.innerHTML='';$('vera').textContent='Ver ficha antigua';return}
    const a=r.antigua;$('vera').textContent='Ocultar ficha antigua';
    z.innerHTML=`<div class="caja"><h3>Ficha antigua · nota ${n(a.nota)} · ${esc(a.valoracion)}</h3><p class="sub" style="margin:4px 0 10px">La que acompañó al vídeo, con el sistema inicial. No es comparable con la nota actual.</p><table>${a.criterios.map(c=>`<tr><td class="izq">${esc(acentos(c[0]))}<br><small>${esc(c[2])}</small></td><td><b>${n(c[1])}</b> / 5</td></tr>`).join('')}</table></div>`}}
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
