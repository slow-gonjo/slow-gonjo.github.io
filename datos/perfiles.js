(function(){
'use strict';
const cache=new Map();let request=0;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hav=(a,b)=>{const rad=Math.PI/180,R=6371;let d1=(b[0]-a[0])*rad,d2=(b[1]-a[1])*rad;let q=Math.sin(d1/2)**2+Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin(d2/2)**2;return 2*R*Math.asin(Math.min(1,Math.sqrt(q)))};
async function getProfile(route){
 if(cache.has(route.gpx))return cache.get(route.gpx);
 const res=await fetch(route.gpx);if(!res.ok)throw Error('No se pudo leer el GPX');
 const xml=new DOMParser().parseFromString(await res.text(),'application/xml');
 if(xml.querySelector('parsererror'))throw Error('GPX no válido');
 const nodes=[...xml.getElementsByTagNameNS('*','trkpt')];if(!nodes.length)nodes.push(...xml.getElementsByTagNameNS('*','rtept'));let pts=[],km=0,last=null;
 for(const n of nodes){let lat=Number(n.getAttribute('lat')),lon=Number(n.getAttribute('lon'));let e=n.getElementsByTagNameNS('*','ele')[0];let ele=e&&e.textContent.trim()?Number(e.textContent):NaN;
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180||!Number.isFinite(ele))continue;
  if(last)km+=hav(last,[lat,lon]);pts.push({km,ele,lat,lon});last=[lat,lon];}
 if(pts.length<2)throw Error('Este GPX no contiene elevaciones suficientes');
 cache.set(route.gpx,pts);return pts;
}
function draw(container,pts){
 const width=760,height=205,L=50,R=15,T=15,B=32;
 let minEle=Infinity,maxEle=-Infinity;for(const p of pts){if(p.ele<minEle)minEle=p.ele;if(p.ele>maxEle)maxEle=p.ele;}const min=Math.floor(minEle/50)*50,max=Math.ceil(maxEle/50)*50;
 const lo=min,hi=max===min?min+50:max,total=pts.at(-1).km||1;
 const x=p=>L+p.km/total*(width-L-R),y=p=>T+(hi-p.ele)/(hi-lo)*(height-T-B);
 const stride=Math.max(1,Math.ceil(pts.length/500));let sampled=pts.filter((p,i)=>i%stride===0);if(sampled.at(-1)!==pts.at(-1))sampled.push(pts.at(-1));
 const line=sampled.map((p,i)=>(i?'L':'M')+x(p).toFixed(1)+' '+y(p).toFixed(1)).join(' ');
 const base=height-B;
 container.innerHTML=`<h4>Perfil de elevación</h4><p class="sg-elev-info">Distancia: ${total.toFixed(1)} km · Altitud: ${Math.round(minEle)}–${Math.round(maxEle)} m</p><svg class="sg-elev-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Perfil de elevación, altitud en metros por distancia en kilómetros"><line x1="${L}" y1="${base}" x2="${width-R}" y2="${base}" stroke="#8397a0"/><line x1="${L}" y1="${T}" x2="${L}" y2="${base}" stroke="#8397a0"/><path d="${line} L ${x(pts.at(-1)).toFixed(1)} ${base} L ${L} ${base} Z" fill="rgba(53,214,232,.17)"/><path d="${line}" fill="none" stroke="#35D6E8" stroke-width="2.6" stroke-linejoin="round"/><text x="${L}" y="${height-7}" fill="#ffffff" font-size="13">0 km</text><text x="${width-R}" y="${height-7}" text-anchor="end" fill="#ffffff" font-size="13">${total.toFixed(1)} km</text><text x="${L-6}" y="${T+5}" text-anchor="end" fill="#ffffff" font-size="12">${hi} m</text><text x="${L-6}" y="${base}" text-anchor="end" fill="#ffffff" font-size="12">${lo} m</text><line class="sg-elev-cursor" x1="${L}" y1="${T}" x2="${L}" y2="${base}" stroke="#fff" stroke-width="1" stroke-dasharray="4 4" visibility="hidden"/><circle class="sg-elev-dot" r="5" fill="#fff" stroke="#35D6E8" stroke-width="2" visibility="hidden"/></svg><div class="sg-elev-readout" aria-live="off">Desliza el cursor por el perfil para consultar distancia y altitud.</div>`;
 const svg=container.querySelector('svg'),cursor=container.querySelector('.sg-elev-cursor'),dot=container.querySelector('.sg-elev-dot'),read=container.querySelector('.sg-elev-readout');
 const move=ev=>{const rect=svg.getBoundingClientRect();const px=(ev.clientX-rect.left)*width/rect.width;const target=Math.max(0,Math.min(total,(px-L)/(width-L-R)*total));let low=0,high=pts.length-1;while(low<high){let mid=(low+high)>>1;if(pts[mid].km<target)low=mid+1;else high=mid;}let p=pts[low];cursor.setAttribute('x1',x(p));cursor.setAttribute('x2',x(p));dot.setAttribute('cx',x(p));dot.setAttribute('cy',y(p));cursor.setAttribute('visibility','visible');dot.setAttribute('visibility','visible');read.textContent=`Km ${p.km.toFixed(2)} · ${Math.round(p.ele)} m de altitud`;if(window.sgMapElevationPoint)window.sgMapElevationPoint({lat:p.lat,lon:p.lon});};
 svg.addEventListener('pointermove',move);svg.addEventListener('pointerdown',move);svg.addEventListener('pointerleave',()=>{cursor.setAttribute('visibility','hidden');dot.setAttribute('visibility','hidden');if(window.sgMapElevationPoint)window.sgMapElevationPoint(null)});
}
window.sgShowElevation=async function(route){const token=++request;const drawer=document.getElementById('detail');if(!drawer)return;
 const panel=document.createElement('section');panel.className='sg-elev-panel';panel.innerHTML='<h4>Perfil de elevación</h4><p>Preparando perfil…</p>';
 const target=drawer.querySelector('.criteria');if(target)target.before(panel);else drawer.append(panel);
 try{const pts=await getProfile(route);if(token!==request||!panel.isConnected)return;draw(panel,pts)}catch(e){if(token===request&&panel.isConnected)panel.innerHTML='<h4>Perfil de elevación</h4><p>No se puede mostrar este perfil: '+esc(e.message)+'</p>'}
};
})();
