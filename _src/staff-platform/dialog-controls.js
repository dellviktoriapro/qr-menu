// Swipe down from the top edge only. Never intercept scrolling through form fields.
(()=>{
 const handled=new WeakSet();
 function attach(box){
  if(handled.has(box))return;
  handled.add(box);
  const dismiss=()=>{
   if(box.getAttribute('aria-busy')==='true'||box.querySelector('[aria-busy=true],#issue-bill-ok:disabled,button[type=submit]:disabled[data-busy]'))return;
   if(box instanceof HTMLDialogElement){
    if(box.requestClose)box.requestClose();
    else if(box.dispatchEvent(new Event('cancel',{cancelable:true})))box.close();
   }else if(box.id==='flow-sheet')box.click();
   else box.querySelector('.x,[data-close],[data-waiter-close]')?.click();
  };
  let start;
  box.addEventListener('touchstart',e=>{
   start=null;
   if(e.touches.length!==1||e.target.closest('button,input,textarea,select,a'))return;
   const touch=e.touches[0],panel=box.querySelector('.sheetin,.panel')||box;
   if(!panel.scrollTop&&Math.abs(touch.clientY-panel.getBoundingClientRect().top)<80)start=touch;
  },{passive:true});
  box.addEventListener('touchend',e=>{
   const touch=e.changedTouches[0];
   if(start&&touch.clientY-start.clientY>88&&Math.abs(touch.clientX-start.clientX)<45)dismiss();
   start=null;
  },{passive:true});
  box.addEventListener('touchcancel',()=>{start=null});
  if(box instanceof HTMLDialogElement||box.id==='flow-sheet'){
   const ensure=()=>{
    const existing=box.querySelector('#edX,#bX,#tqX');
    if(existing){
     existing.textContent='×';
     existing.classList.add('dismiss-x');
     existing.setAttribute('aria-label','Закрыть');
     return;
    }
    if(box.querySelector('.dismiss-x,button.x,.range-close,[data-range-close],[data-range-cancel]'))return;
    const x=document.createElement('button');
    x.className='dismiss-x';x.type='button';x.textContent='×';
    x.setAttribute('aria-label','Закрыть');
    x.style.cssText='float:right;position:sticky;top:0;z-index:5;min-width:42px;min-height:42px;width:42px;height:42px;padding:0;margin:0 0 6px 8px;background:transparent;color:inherit;border:1px solid currentColor;font:24px/1 sans-serif;box-shadow:none';
    x.onclick=dismiss;
    (box.querySelector('.sheetin')||box).prepend(x);
   };
   const target=box.querySelector('.sheetin')||box;
   new MutationObserver(ensure).observe(target,{childList:true});
   ensure();
  }
 }
 const selector='dialog:not(.range-dialog),.sheet';
 function scan(el){
  if(el.nodeType!==1)return;
  if(el.matches(selector))attach(el);
  el.querySelectorAll(selector).forEach(attach);
 }
 scan(document.body);
 new MutationObserver(changes=>changes.forEach(c=>c.addedNodes.forEach(scan))).observe(document.body,{subtree:true,childList:true});
})();
