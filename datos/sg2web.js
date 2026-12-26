/* Sistema de puntuacion SG2 en la web: une las fichas antiguas con las nuevas */
(function(){
'use strict';
const S=window.SG2||{rutas:{},nuevas:[],mostrarAntiguas:true};
const rutas=window.SLOW_GONJO_ROUTES;
const ORDEN=['Curvas','Paisaje','Firme','Fluidez','Tranquilidad','Cultura','Servicios','Seguridad','Limpieza','Anchura','Desnivel'];
const TILDES={'Conservacion del firme':'Conservación del firme','Senalizacion y protecciones':'Señalización y protecciones','Mantenimiento de la via':'Mantenimiento de la vía','Anchura de la via':'Anchura de la vía','Tecnica':'Técnica','Densidad de trafico':'Densidad de tráfico','Interes patrimonial':'Interés patrimonial','Disfrute de conduccion':'Disfrute de conducción'};
const n1=v=>v==null?'—':Number(v).toFixed(1).replace('.',',');
const REC=S.recomendaciones||[['Imprescindible',8.3,'#7b3fc4'],['Recomendable',7.5,'#2e8b57'],['Interesante',7,'#2f6db5'],['Normalita',6.4,'#7a7f85'],['Prescindible',0,'#b5523b']];
const rec=v=>REC.find(x=>v>=x[1])||REC[REC.length-1];
const chapa=v=>`<span class="sg2-rec" style="background:${rec(v)[2]}">${rec(v)[0]}</span>`;
const valoracion=v=>rec(v)[0];
S.nuevas.forEach(r=>rutas.push(r));
rutas.forEach(r=>{
  r.chapter=Number(r.chapter);
  r.criteria.forEach(c=>c[0]=TILDES[c[0]]||c[0]);
  const s=S.rutas[r.code];r.sg2=s||null;
  r.nueva=r.chapter>37;
  r.fichaNota=r.score;r.fichaValoracion=r.rating;
  if(s){r.score=Number(s.moto);r.rating=valoracion(r.score)}else{r.score=Number(r.score)}
});
function radar(s){
  const R=105,cx=190,cy=140,n=ORDEN.length;
  const p=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/n;return [cx+Math.cos(a)*R*v/10,cy+Math.sin(a)*R*v/10]};
  const poli=v=>ORDEN.map((k,i)=>p(i,v(k)).map(x=>x.toFixed(1)).join(',')).join(' ');
  return `<svg viewBox="0 0 380 285" style="width:100%;height:auto" role="img" aria-label="Gráfica de los once criterios">${[2.5,5,7.5,10].map(v=>`<polygon points="${poli(()=>v)}" fill="none" stroke="#c3cccd"/>`).join('')}${ORDEN.map((k,i)=>{const [x,y]=p(i,10),[tx,ty]=p(i,11.8);return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#d3dada"/><text x="${tx}" y="${ty+4}" font-size="11" fill="#33454f" text-anchor="${tx>cx+8?'start':tx<cx-8?'end':'middle'}">${k}</text>`}).join('')}<polygon points="${poli(k=>s.notas[k]||0)}" fill="#e85d2455" stroke="#e85d24" stroke-width="2.5"/></svg>`;
}
const enlacePuntos='<button type="button" class="sg2-como" data-go-como>Cómo puntuamos</button>';
window.SG2WEB={
  antigua:false,
  usaNueva(r){return !!r.sg2&&!this.antigua},
  chapa:r=>r.sg2?chapa(r.score):r.rating,
  aviso:r=>r.sg2?`<div class="sg2-aviso">Esta es la <b>ficha antigua</b>, la que acompañó al vídeo. La nota actual es <b>${n1(r.sg2.moto)}</b> (${valoracion(r.score)}). <p><button type="button" class="btn primary" data-ficha="nueva">Volver a la ficha nueva</button></p></div>`:'',
  ficha(r){
    const s=r.sg2,dato=(t,v)=>`<div class="kpi"><b>${v}</b>${t}</div>`;
    return `<p>${chapa(r.score)}</p><div class="kpis sg2">${dato('nota moto /10',n1(s.moto))}${dato('diversión /10',n1(s.diversion))}${dato('dificultad técnica /10',n1(s.dificultad))}${dato('kilómetros',String(r.km).replace('.',','))}${dato('ascenso m','+'+r.ascent)}${dato('descenso m','−'+r.descent)}${dato('anchura media m',n1(s.anchura))}${dato('curvas por km',n1(s.curvasKm))}</div>
    ${r.observations?`<p><b>Observaciones:</b> <span class="sg2-obs"></span></p>`:''}
    <h4>Los once criterios</h4>${radar(s)}
    <div class="criteria">${ORDEN.map(k=>`<div class="criterion"><div><b>${k}</b></div><div class="points">${n1(s.notas[k])}</div></div>`).join('')}</div>
    <h4>Nota según cómo viajes</h4><div class="criteria">${Object.entries(s.perfiles).filter(x=>x[1]!=null).map(([k,v])=>`<div class="criterion"><div><b>${k}</b></div><div class="points">${n1(v)}</div></div>`).join('')}</div>
    <div class="badges">${s.durezaIda?`<span class="badge">Bici, ida: ${s.durezaIda}</span><span class="badge">Bici, vuelta: ${s.durezaVuelta}</span>`:''}${s.autocaravana?`<span class="badge">Autocaravana: ${s.autocaravana}</span>`:''}</div>
    <p>${enlacePuntos}</p>${!r.nueva&&S.mostrarAntiguas?'<p><button type="button" class="btn primary" data-ficha="antigua">Ver ficha antigua</button></p>':''}`;
  }
};
const t=document.getElementById('sg2-recom');
if(t)t.innerHTML=REC.map((x,i)=>`<tr><td><span class="sg2-rec" style="background:${x[2]}">${x[0]}</span></td><td>${i<REC.length-1?'desde '+n1(x[1]):'menos de '+n1(REC[i-1][1])}</td></tr>`).join('');
})();
