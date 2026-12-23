const jobs=[
 ['Blue J','bluej.png','Customer Success','Jan 2027 – Present','I focus on helping customers implement Blue J, adopt it across their teams, and get more value from it in their day-to-day tax research.'],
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
dialog.onclick=e=>{
 if(e.target===dialog || e.target.matches('.project-view img'))dialog.close()
}
const navigation=document.createElement('div')
navigation.className='slide-nav'
navigation.innerHTML=`<button aria-label="Previous photo">‹</button>
 <span aria-live="polite" aria-atomic="true"></span>
 <button aria-label="Next photo">›</button>`
closePreview.before(navigation)
const [previousSlide,counter,nextSlide]=navigation.children
let slides=[],page=0
previousSlide.onclick=()=>goToPage(page-1)
nextSlide.onclick=()=>goToPage(page+1)

function goToPage(i){
 page=(i+slides.length)%slides.length
 const button=slides[page]
 const copy=button.querySelector('img').cloneNode()
 copy.loading='eager'
 copy.draggable=false
 dialog.classList.remove('zoomed')
 zoom.textContent='Zoom in'
 dialog.querySelector('img').replaceWith(copy)
 dialog.querySelector('.pan')?.scrollTo(0,0)
 dialog.setAttribute('aria-label',button.textContent.trim()||copy.alt)
 counter.textContent=(page+1)+' / '+slides.length
 dialog.querySelectorAll('.tabs button').forEach((b,n)=>b.setAttribute('aria-pressed',n===page))
}
function addCookbookControls(frame){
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
}

let touchStart=null,wheelDistance=0,lastWheel=0
dialog.onclose=()=>{
 const frame=dialog.querySelector('.cook-preview,.pan')
 if(frame){dialog.append(frame.querySelector('img'));frame.remove()}
 dialog.classList.remove('project-view','zoomed')
 slides=[]
 touchStart=null
 wheelDistance=lastWheel=0
}
dialog.onkeydown=e=>{
 if(!slides.length||!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault()
 goToPage(page+(e.key==='ArrowLeft'?-1:1))
}
// Leave native panning and pinch zoom alone when the image is enlarged.
dialog.ontouchstart=e=>{
 touchStart=slides.length && e.touches.length===1 && !dialog.classList.contains('zoomed')
  ? e.touches[0] : null
}
dialog.addEventListener('touchend',e=>{
 if(!touchStart)return
 const end=e.changedTouches[0]
 const dx=end.clientX-touchStart.clientX,dy=end.clientY-touchStart.clientY
 touchStart=null
 if(Math.abs(dx)<42||Math.abs(dx)<=Math.abs(dy))return
 if(e.cancelable)e.preventDefault()
 goToPage(page+(dx<0?1:-1))
},{passive:false})

// Count a trackpad swipe and its momentum as one step.
dialog.addEventListener('wheel',e=>{
 if(!slides.length||e.ctrlKey||dialog.classList.contains('zoomed'))return
 e.preventDefault()
 const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
 if(e.timeStamp-lastWheel>160)wheelDistance=0
 lastWheel=e.timeStamp
 if(Math.abs(wheelDistance)>=40)return
 wheelDistance+=delta*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
 if(Math.abs(wheelDistance)>=40)goToPage(page+Math.sign(wheelDistance))
},{passive:false})

for(const button of document.querySelectorAll('.shot')){
 button.onclick=()=>{
  slides=[...button.closest('.gallery').querySelectorAll('.shot')]
  const frame=document.createElement('div')
  const cookbook=button.closest('#chewa')
  frame.className=cookbook?'cook-preview':'pan'
  dialog.append(frame)
  frame.append(dialog.querySelector('img'))
  if(cookbook)addCookbookControls(frame)
  dialog.classList.add('project-view')
  goToPage(slides.indexOf(button))
  dialog.showModal()
 }
}
