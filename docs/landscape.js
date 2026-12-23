const root=document.documentElement
const themeButton=document.querySelector('#theme')
function describeTheme(){
 const night=root.dataset.theme==='night'
 themeButton.setAttribute('aria-checked',night)
 themeButton.title=night?'Switch to day':'Switch to night'
}
describeTheme()
themeButton.onclick=()=>{
 root.dataset.theme=root.dataset.theme==='night'?'day':'night'
 describeTheme()
 try{localStorage.setItem('theme',root.dataset.theme)}catch{}
}
const hero=document.querySelector('.hero')
const scenery=hero.querySelector('.scenery')
const motion=matchMedia('(prefers-reduced-motion:no-preference)')
const menu=[...document.querySelectorAll('header a[href^="#"]')]
const sections=menu.map(link=>document.querySelector(link.hash))
let ticking=false,activeSection=-1
function updateScene(){
 ticking=false
 const y=Math.max(0,scrollY),height=innerHeight
 const visible=y<hero.offsetHeight
 let current=sections.findLastIndex(el=>el.getBoundingClientRect().top<height*.36)
 if(y+height>=document.documentElement.scrollHeight-2)current=sections.length-1
 if(current!==activeSection)menu.forEach((link,i)=>{
  if(i===current)link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
 })
 activeSection=current
 if(visible)scenery.style.transform=motion.matches?'translate3d(0,'+Math.min(y*.075,38)+'px,0)':'none'
 hero.classList.toggle('paused',!visible)
}
function queueScene(){
 if(!ticking){ticking=true;requestAnimationFrame(updateScene)}
}
window.addEventListener('scroll',queueScene,{passive:true})
window.addEventListener('resize',queueScene)
motion.addEventListener('change',queueScene)
new ResizeObserver(queueScene).observe(document.body)
updateScene()
if(motion.matches && 'IntersectionObserver' in window){
 const enter=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   entry.target.classList.remove('waiting')
   enter.unobserve(entry.target)
  }
 },{rootMargin:'0px 0px 40px'})
 document.querySelectorAll('.block h2,.projects article,.highlights article').forEach(el=>{
  if(el.getBoundingClientRect().top>innerHeight){
   el.classList.add('waiting')
   enter.observe(el)
  }
 })
}

