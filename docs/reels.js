for(const reel of document.querySelectorAll('.reel')){
 const group=reel.closest('.reveal').id
 const url='https://jed-highlights-83jf.jocundseed8193.chatgpt.site/reels/'+group
 const fallback=highlights[group]||[]
 let files=fallback
 let index=0
 reel.innerHTML=`<div class="stage"></div>
 <div class="controls" hidden><button>Previous</button><span aria-live="polite"></span><button>Next</button></div>
 <output aria-live="polite"></output>`
 const [stage,controls,status]=reel.children
 const [prev,count,next]=controls.children
 function render(){
  stage.querySelector('video')?.pause()
  stage.replaceChildren()
  const file=files[index]
  controls.hidden=files.length<2
  count.textContent=(index+1)+' / '+files.length
  reel.hidden=!file
  if(!file)return
  const video=/\.(mov|webm|mp4)$/.test(file)
  const media=document.createElement(video?'video':'img')
  media.src=file==='softball.png'?file:url+'/'+file
  media.onerror=()=>{status.textContent='This browser could not display the file. Try a JPEG photo or an MP4 video.'}
  if(video){
   media.controls=true
   media.playsInline=true
   media.preload='metadata'
   stage.append(media)
  }else{
   media.alt=file==='softball.png'?'Jed swinging at home plate':reel.getAttribute('aria-label')+' photo '+(index+1)
   const open=document.createElement('button')
   open.append(media)
   open.onclick=()=>{
    dialog.querySelector('img').replaceWith(media.cloneNode())
    dialog.setAttribute('aria-label',media.alt)
    dialog.showModal()
   }
   stage.append(open)
  }
 }
 function move(step){
  if(files.length<2)return
  index=(index+step+files.length)%files.length
  status.textContent=''
  render()
 }
 prev.onclick=()=>move(-1)
 next.onclick=()=>move(1)
 reel.onkeydown=e=>{
  if(e.target.tagName==='VIDEO')return
  if(e.key==='ArrowRight')move(1)
  if(e.key==='ArrowLeft')move(-1)
 }
 let start
 stage.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
 stage.ontouchend=e=>{
  if(!start)return
  const end=e.changedTouches[0],dx=end.clientX-start.clientX
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(end.clientY-start.clientY))move(dx<0?1:-1)
  start=null
 }
 render()
 let loading=false
 async function refresh(){
  if(loading||document.hidden)return
  loading=true
  try{
   const res=await fetch(url,{cache:'no-store',credentials:'omit'})
   if(!res.ok)return
   const data=await res.json()
   const available=data.files.filter(name=>/^\d{13}-[a-f0-9-]{36}\.(jpg|png|gif|webp|mp4|webm|mov)$/.test(name))
   const previous=files[index]
   const nextFiles=[...available,...fallback]
   if(JSON.stringify(files)===JSON.stringify(nextFiles))return
   const playing=stage.querySelector('video')
   if(playing&&!playing.paused&&nextFiles.includes(previous))return
   const keep=index!==0&&nextFiles.includes(previous)
   files=nextFiles
   index=keep?files.indexOf(previous):0
   status.textContent=''
   render()
  }catch{/* Keep the last working gallery when offline. */}
  finally{loading=false}
 }
 refresh()
 document.addEventListener('visibilitychange',refresh)
 window.addEventListener('pageshow',refresh)
 setInterval(refresh,60000)
}
