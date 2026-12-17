// One shared interaction for both stations. Only intentional horizontal drags count.
for(const card of el.querySelectorAll('.oc.v2')){
 const toggles=[...card.querySelectorAll('.floor-toggle')];
 if(toggles.length&&toggles.every(b=>b.getAttribute('aria-pressed')==='true')){
  const tick=document.createElement('span');
  tick.className='floor-complete';
  tick.textContent='✓';
  tick.title=ST.lang==='ru'?'Всё вынесено':'Đã phục vụ tất cả';
  card.querySelector('.side b')?.after(tick);
 }
 for(const button of toggles){
  const section=button.closest('.order-station');
  const {ticket,area}=button.dataset;
  const order=ST.orders.find(o=>o.id===ticket);
  if(!order||button.disabled)continue;
  const lines=Object.fromEntries(stationItems(order,area).map(i=>[i.id,i.qty]));
  const marked=button.getAttribute('aria-pressed')==='true';
  const save=value=>{if(value!==marked)options.onFloorMark?.(ticket,area,value,lines)};
  let start=null,ignoreUntil=0;
  button.onclick=e=>{if(!e.detail||performance.now()>ignoreUntil)save(!marked)};
  section.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   start={x:e.clientX,y:e.clientY,id:e.pointerId};
  };
  function clear(){
   start=null;
   section.style.removeProperty('translate');
   section.classList.remove('floor-drag');
  }
  section.onpointercancel=clear;
  section.onpointermove=e=>{
   if(start?.id!==e.pointerId)return;
   const dx=e.clientX-start.x,dy=e.clientY-start.y;
   if(Math.hypot(dx,dy)<10)return;
   ignoreUntil=performance.now()+450;
   if(Math.abs(dy)*1.7>Math.abs(dx)){clear();return}
   section.setPointerCapture(e.pointerId);
   section.classList.add('floor-drag');
   section.style.translate=Math.sign(dx)*Math.min(22,Math.abs(dx)/4)+'px';
  };
  section.onpointerup=e=>{
   if(start?.id!==e.pointerId)return;
   const dx=e.clientX-start.x,dy=e.clientY-start.y;
   clear();
   if(Math.abs(dx)>=56&&Math.abs(dx)>Math.abs(dy)*1.7){
    ignoreUntil=performance.now()+450;
    save(dx>0);
   }
  };
 }
}
