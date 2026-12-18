(function(){
'use strict';
const source=window.SLOW_GONJO_ROUTES||[];
const body=document.getElementById('ranking');
const byId=id=>document.getElementById(id);
if(!body||!byId('sgRankClass'))return;
const controls=['sgRankClass','sgRankScore','sgRankKm','sgRankFrom','sgRankTo'];
const category=byId('sgRankClass');
[...new Set(source.map(r=>r.roadClass).filter(Boolean))].sort().forEach(name=>{const o=document.createElement('option');o.value=name;o.textContent=name;category.appendChild(o)});
const dateValue=s=>{const m=String(s||'').match(/^(\d{1,2})\/(\d{4})$/);return m?Number(m[2])*12+Number(m[1]):null};
const monthValue=s=>{const m=String(s||'').match(/^(\d{4})-(\d{2})$/);return m?Number(m[1])*12+Number(m[2]):null};
const rows=[...body.querySelectorAll('tr[data-id]')];
const routeById=new Map(source.map(r=>[String(r.id),r]));
function apply(){
 const cat=category.value,score=Number(byId('sgRankScore').value)||0,km=byId('sgRankKm').value;
 const from=monthValue(byId('sgRankFrom').value),to=monthValue(byId('sgRankTo').value);
 let count=0;
 for(const row of rows){
  const r=routeById.get(row.dataset.id);if(!r){row.hidden=true;continue}
  const length=Number(r.km),date=dateValue(r.date);
  let ok=(!cat||r.roadClass===cat)&&Number(r.score)>=score;
  if(km==='0-20')ok=ok&&length<=20;
  if(km==='20-50')ok=ok&&length>20&&length<=50;
  if(km==='50-999999')ok=ok&&length>50;
  if(from!==null)ok=ok&&date!==null&&date>=from;
  if(to!==null)ok=ok&&date!==null&&date<=to;
  row.hidden=!ok;row.style.display=ok?'':'none';if(ok)count++;
 }
 byId('sgRankCount').textContent=count+' de '+rows.length+' rutas';
}
controls.forEach(id=>{byId(id).addEventListener('change',apply)});
byId('sgRankReset').addEventListener('click',()=>{controls.forEach(id=>byId(id).value='');byId('sgRankScore').value='0';apply()});
apply();
})();
