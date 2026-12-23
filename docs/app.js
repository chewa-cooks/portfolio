const jobs=[
 ['Blue J','bluej.png','Customer Success','Jan 2027 – Present','I help customers get comfortable using Blue J for tax research and make it part of their day-to-day work.'],
 ['Salesforce','salesforce.svg','Account Executive','Jul 2024 – Dec 2025','I sold the full Salesforce product suite to small businesses, working with business leaders to align technology investments with their sales, marketing and customer service priorities.',[
  ['sales','Sales Cloud'],['service','Service Cloud'],['marketing','Marketing Cloud'],['slack','Slack'],['tableau','Tableau'],['heroku','Heroku'],['agentforce','Agentforce']
 ]],
 ['Cloudflare','cloudflare.svg','Senior Enterprise Business Development Representative','Jun 2022 – Jul 2024','I managed outbound prospecting for my enterprise accounts, from researching target companies to qualifying opportunities. I spoke with IT and security leaders about how they protected applications, delivered content and managed employee access.',[
  ['ddos','DDoS Protection'],['waf','Web Application Firewall'],['cdn','CDN'],['access','Zero Trust Access'],['workers','Workers']
 ]],
 ['TD Canada Trust','','Retail & Small Business Banking','2017 – 2022','I started as a teller, helping customers with everyday banking. As a Small Business Account Manager, I advised owners on credit and emergency funding. I later became a Loyalty and Advice Specialist, helping businesses across Canada arrange loans and piloting TD’s online application system.<ul class="career"><li>Teller · 2017–2020</li><li>Small Business Account Manager · 2020–2021</li><li>Loyalty and Advice Specialist · 2021–2022</li></ul>']];
function productList(products){
 if(!products)return '';
 return '<ul class="products">'+products.map(([icon,name])=>'<li><img src="'+icon+'.svg" alt="">'+name+'</li>').join('')+'</ul>';
}
let locked=null;
const rows=jobs.map(([company,icon,role,date,body,products],i)=>{
 const row=document.createElement('div');
 row.className='job';
 row.innerHTML=`<button aria-expanded="false" aria-controls="detail${i}"><span class="logo">${icon?'<img src="'+icon+'" alt="">':'<b>TD</b>'}</span><strong>${company}</strong><span class="role">${role}</span><span class="date">${date}</span><span aria-hidden="true" class="plus"></span></button><div inert class="reveal" id="detail${i}"><div><div class="bubble">${body}${productList(products)}</div></div></div>`;
 document.querySelector('#jobs').append(row);
 row.onpointerenter=e=>{
   if(e.pointerType!=='mouse'||locked||scrolling)return;
   clearTimeout(timer);
   timer=setTimeout(()=>{if(!locked&&row.matches(':hover'))show(row)},160);
 };
 row.onpointerleave=()=>{clearTimeout(timer);if(!locked&&row.firstChild.getAttribute('aria-expanded')==='true')show(null)};
 row.firstChild.onclick=()=>{clearTimeout(timer);locked=locked===row?null:row;show(locked)};
 return row;
});
let timer,scrollTimer,scrolling=false;
window.addEventListener('scroll',()=>{
 if(!scrolling&&!locked&&document.querySelector('.job button[aria-expanded="true"]'))show(null);
 scrolling=true;
 clearTimeout(timer);
 clearTimeout(scrollTimer);
 scrollTimer=setTimeout(()=>scrolling=false,130);
},{passive:true});

// Ease discrete wheel notches only. Leave continuous gestures to the browser.
const wheelMotion=matchMedia('(any-pointer:fine) and (prefers-reduced-motion:no-preference)')
let frame=0, destination=0, position=0, lastTick=0, lastGesture=-Infinity
function interruptWheel(){
 cancelAnimationFrame(frame)
 frame=0
}
function glide(now){
 if(Math.abs(scrollY-position)>1 || dialog.open)return interruptWheel()
 const dt=Math.max(1,Math.min(48,now-lastTick))
 lastTick=now
 position+=(destination-position)*(1-Math.exp(-dt/68))
 if(Math.abs(destination-position)<0.6)position=destination
 window.scrollTo({top:position,behavior:'instant'})
 frame=position===destination?0:requestAnimationFrame(glide)
}
function easeWheel(event){
 const {deltaMode,deltaY,deltaX}=event
 if(!event.cancelable||event.defaultPrevented||event.ctrlKey||event.metaKey||
    event.altKey||event.shiftKey||dialog.open||event.target.closest?.('video,textarea,select')){
  return interruptWheel()
 }
 const now=performance.now()
 const notch=deltaMode===1 || (deltaMode===0 && (deltaY%100===0 || deltaY%120===0))
 if(!notch||deltaX||!deltaY){
  lastGesture=now
  return interruptWheel()
 }
 if(now-lastGesture<180)return
 const distance=deltaY*(deltaMode===1?32:1)
 if(!frame||Math.sign(destination-scrollY)!==Math.sign(distance)){
  position=destination=scrollY
 }
 const limit=document.documentElement.scrollHeight-innerHeight
 destination=Math.max(0,Math.min(limit,destination+distance))
 if(destination===scrollY&&!frame)return
 event.preventDefault()
 if(!frame){
  lastTick=now
  frame=requestAnimationFrame(glide)
 }
}
function updateWheel(){
 interruptWheel()
 window.removeEventListener('wheel',easeWheel)
 if(wheelMotion.matches)window.addEventListener('wheel',easeWheel,{passive:false})
}
wheelMotion.addEventListener('change',updateWheel)
updateWheel()
for(const type of ['pointerdown','keydown','touchstart','hashchange','resize','pagehide']){
 window.addEventListener(type,interruptWheel,{passive:true})
}
function toggle(button,panel,active){
 button.setAttribute('aria-expanded',String(active));
 panel.inert=!active;
}
function show(active){
 for(const row of rows){
   row.classList.toggle('pinned',locked===row);
   toggle(row.firstChild,row.lastChild,row===active);
 }
}
function reset(){clearTimeout(timer);locked=null;show(null)}
document.addEventListener('keydown',e=>{if(e.key==='Escape')reset()});
document.addEventListener('click',e=>{if(!e.target.closest('.job'))reset()});
document.addEventListener('focusin',e=>{if(locked&&!locked.contains(e.target))reset()});
for(const button of document.querySelectorAll('.project')){
 const panel=document.getElementById(button.getAttribute('aria-controls'));
 button.onclick=()=>{toggle(button,panel,panel.inert);if(panel.inert)panel.querySelector("video")?.pause()};
}
const dialog=document.querySelector('dialog');
const closePreview=dialog.querySelector('button')
const zoom=document.createElement('button')
zoom.className='zoom'
zoom.textContent='Zoom in'
closePreview.before(zoom)
zoom.onclick=()=>{
 const enlarged=dialog.classList.toggle('zoomed')
 zoom.textContent=enlarged?'Fit image':'Zoom in'
 if(!enlarged)dialog.querySelector('.pan').scrollTo(0,0)
}
closePreview.onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
const cookbook=[...document.querySelectorAll('#chewa .shot')]
let page=0
function openScreen(button){
 const image=button.querySelector('img')
 const copy=image.cloneNode()
 copy.loading='eager'
 dialog.querySelector('img').replaceWith(copy)
 dialog.setAttribute('aria-label',button.textContent.trim()||image.alt)
}
function goToPage(i){
 page=(i+cookbook.length)%cookbook.length
 openScreen(cookbook[page])
 dialog.querySelectorAll('.tabs button').forEach((b,n)=>b.setAttribute('aria-pressed',n===page))
}
function previewCookbook(i){
 const frame=document.createElement('div')
 frame.className='cook-preview'
 dialog.append(frame)
 frame.append(dialog.querySelector('img'))
 const tabs=document.createElement('div')
 tabs.className='tabs'
 frame.append(tabs)
 function control(parent,name,action){
   const button=document.createElement('button')
   button.setAttribute('aria-label',name)
   button.onclick=action
   parent.append(button)
 }
 control(frame,'Previous screen',()=>goToPage(page-1))
 ;['Pantry','Cookbook','Recipe'].forEach((name,n)=>control(tabs,name,()=>goToPage(n)))
 goToPage(i)
}
// A modal backdrop also targets the dialog. Check its actual bounds instead.
let dismissTimer,fadeTimer,trackingPreview=false
function insidePreview(event){
 const box=dialog.getBoundingClientRect()
 return event.clientX>=box.left && event.clientX<=box.right &&
        event.clientY>=box.top && event.clientY<=box.bottom
}
function cancelDismiss(){
 clearTimeout(dismissTimer)
 clearTimeout(fadeTimer)
 dialog.classList.remove('leaving')
 dismissTimer=undefined
}
function scheduleDismiss(){
 if(!trackingPreview || dismissTimer!==undefined)return
 dismissTimer=setTimeout(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return dialog.close()
  dialog.classList.add('leaving')
  fadeTimer=setTimeout(()=>dialog.close(),200)
 },160)
}
function trackPreview(event){
 if(event.pointerType!=='mouse'||!dialog.open)return
 if(insidePreview(event)){
  trackingPreview=true
  cancelDismiss()
 }else scheduleDismiss()
}
dialog.onclose=()=>{
 cancelDismiss()
 trackingPreview=false
 dialog.removeEventListener('pointermove',trackPreview)
 document.documentElement.removeEventListener('mouseleave',scheduleDismiss)
 const frame=dialog.querySelector('.cook-preview,.pan')
 if(frame){dialog.append(frame.querySelector('img'));frame.remove()}
 dialog.classList.remove('project-view','zoomed')
 zoom.textContent='Zoom in'
}
dialog.onkeydown=e=>{
 if(!dialog.querySelector('.cook-preview'))return
 if(e.key==='ArrowLeft')goToPage(page-1)
 if(e.key==='ArrowRight')goToPage(page+1)
}
for(const button of document.querySelectorAll('.shot')){
 button.onclick=event=>{
  const i=cookbook.indexOf(button)
  if(i>=0)previewCookbook(i)
  else {
   openScreen(button)
   const pan=document.createElement('div')
   pan.className='pan'
   pan.append(dialog.querySelector('img'))
   dialog.append(pan)
  }
  dialog.classList.add('project-view')
  dialog.showModal()
  if(event.detail && event.pointerType==='mouse'){
   trackingPreview=insidePreview(event)
   dialog.addEventListener('pointermove',trackPreview)
   document.documentElement.addEventListener('mouseleave',scheduleDismiss)
  }
 }
}
