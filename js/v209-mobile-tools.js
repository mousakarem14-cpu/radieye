(function(){
 const mq=matchMedia('(max-width:899px)'), d=document.createElement('dialog');
 d.id='re209-sheet'; d.setAttribute('aria-labelledby','re209-title');
 const ar=()=>document.documentElement.lang.startsWith('ar');
 const handle=document.createElement('div'); handle.className='re-handle'; handle.setAttribute('aria-hidden','true');
 const h=document.createElement('h2'); h.id='re209-title';
 const close=document.createElement('button'); close.type='button'; close.onclick=()=>d.close();
 const list=document.createElement('div'); d.append(handle,h,close,list); document.body.append(d);
 const buttons=[];
 for(let i=0;i<3;i++){const b=document.createElement('button'); b.type='button'; b.onclick=()=>{const target=document.querySelectorAll('#sh-sec-tools .re208-actions > button:not(.re209-open)')[i]; if(target){d.close();target.click();}}; list.append(b); buttons.push(b);}
 function labels(){h.textContent=ar()?'أدوات المجسم':'Model controls'; close.textContent=ar()?'إغلاق':'Close'; (ar()?['التشريح والطبقات','الوضعيات','أدوات العرض']:['Dissection & layers','Poses','View tools']).forEach((s,i)=>buttons[i].textContent=s);}
 let opener;
 function mount(){const bar=document.querySelector('#sh-sec-tools .re208-actions'); if(!bar)return; let b=bar.querySelector('.re209-open'); if(!b){b=document.createElement('button');b.type='button';b.className='re209-open';b.setAttribute('aria-haspopup','dialog'); b.onclick=()=>{labels();opener=b;if(!d.open)d.showModal();};bar.append(b);} const s=ar()?'فتح أدوات المجسم':'Open model controls'; if(b.textContent!==s)b.textContent=s;}
 d.addEventListener('close',()=>{if(opener&&opener.isConnected)opener.focus();});
 d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});
 let y=null; handle.addEventListener('pointerdown',e=>{y=e.clientY;handle.setPointerCapture(e.pointerId);}); handle.addEventListener('pointerup',e=>{if(y!==null&&e.clientY-y>55)d.close();y=null;});handle.addEventListener('pointercancel',()=>y=null);
 new MutationObserver(mount).observe(document.body,{childList:true,subtree:true}); new MutationObserver(mount).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});mount();mq.addEventListener('change',()=>{if(!mq.matches&&d.open)d.close();});
})();
