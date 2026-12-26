// Two teaching stops in one simplified ventricular cycle. The dots
// indicate simultaneous flow, not the transit time of a blood cell.
export const squeezed=.4
// Give the shorter squeeze caption three seconds in slow motion.
export const slowBeatMs=3000/squeezed
// Keep rounded slider values on the same side of each teaching stop.
// A paused frame just after the squeeze must still read as filling.
export function beatPercent(phase){
  const stop=squeezed*100
  if(phase===0||phase===squeezed||phase===1)return phase*100
  const percent=Math.round(phase*100)
  return phase<squeezed?Math.max(1,Math.min(stop-1,percent)):
    Math.max(stop+1,Math.min(99,percent))
}
export function nextBeatStop(phase){
  return phase<squeezed||phase===1?squeezed:1
}
export function advanceBeat(phase,ms,slow,once){
  const next=phase+Math.min(160,ms)/(slow?slowBeatMs:850)
  return once?Math.min(1,next):next%1
}
export function beatFrame(phase){
  const out=phase>0&&phase<=squeezed
  const t=out?phase/squeezed:(phase===0?1:(phase-squeezed)/(1-squeezed))
  const travel=(1-Math.cos(Math.PI*t))/2
  return {out,travel,pulse:-.057*(out?travel:1-travel)}
}

// Let readers follow one circuit without stopping the other side.
export function flowNote(side,out,fast){
  if(side==='Right'){
    if(fast)return 'The vena cava brings oxygen-poor blood to the heart.'
    return out?'The right ventricle pumps blood to the lungs.':'The vena cava brings oxygen-poor blood from the body.'
  }
  if(side==='Left'){
    if(fast)return 'The aorta carries oxygen-rich blood to the body.'
    return out?'The left ventricle pumps blood into the aorta.':'Oxygen-rich blood returns from the lungs.'
  }
  if(fast)return 'Both sides pump together. Select a path to follow it.'
  return out?'Both ventricles squeeze and push blood out.':'Both ventricles relax and fill with blood.'
}

// Short segments of the superior vena cava and ascending aorta. Match
// the pulse centre used by both renderers before projecting the arrow.
const vessels={
  Right:[[-.015,1.387,.021],[-.016,1.354,.020]],
  Left:[[.006,1.348,.024],[.006,1.369,.022],[.012,1.379,.016]]
}
export function vesselArrow(side,{out,travel,pulse},fast,project,rot){
  // The arch can obscure the vein in profile. Limit arrows to front views.
  if(!side||rot[8]<.78)return null
  const points=vessels[side].map(([x,y,z])=>project([
    x+(x-.024)*pulse,y+(y-1.306)*pulse,z+(z-.03)*pulse
  ]))
  const active=out===(side==='Left')
  const t=(fast||!active) ? .5 : .3+.36*travel
  const [a,b,c]=points
  const centre=[],tangent=[]
  for(let i=0;i<2;i++){
    if(c){
      centre.push((1-t)**2*a[i]+2*t*(1-t)*b[i]+t*t*c[i])
      tangent.push((1-t)*(b[i]-a[i])+t*(c[i]-b[i]))
    }else{
      centre.push(a[i]+t*(b[i]-a[i]))
      tangent.push(b[i]-a[i])
    }
  }
  const end=c||b,length=Math.hypot(end[0]-a[0],end[1]-a[1])
  if(length<14)return null
  return {centre,angle:Math.atan2(tangent[1],tangent[0]),size:Math.min(32,length*.57),
    opacity:(fast||active?1:.32)*Math.min(1,(rot[8]-.78)*10)}
}

export function heartbeat(article,icon,quiet,redraw,viewer){
  const marker=document.createElement('div')
  marker.className='beat-arrow'
  marker.hidden=true
  marker.setAttribute('aria-hidden','true')
  marker.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 12H21M14 5L21 12L14 19"/></svg>'
  viewer.append(marker)
  const panel=document.createElement('section')
  panel.className='heartbeat'
  panel.setAttribute('aria-label','Follow one heartbeat')
  const arrow='<i aria-hidden="true"><b></b></i>'
  function route(start,side,end){
    const label=[start,'the '+side.toLowerCase()+' side of the heart',end.toLowerCase()].join(' to ')
    return '<button class="beat-route" data-side="'+side+'" aria-pressed="false" aria-label="'+label+'"><span>'+start+'</span>'+arrow+'<strong>'+side+' heart</strong>'+arrow+'<span>'+end+'</span></button>'
  }
  panel.innerHTML='<div class="beat-controls"><button class="beat-play"></button><button class="beat-speed" aria-pressed="false" aria-label="Slow motion">Slow</button><button class="beat-step" aria-label="Next heartbeat step">'+icon('Step')+'Step</button><button class="beat-once" aria-label="One beat in slow motion" title="Watch one slow heartbeat and stop">One beat</button></div>'+
    route('Body','Right','Lungs')+route('Lungs','Left','Body')+'<div class="beat-note" aria-live="off"></div>'+
    '<div class="beat-scrub" hidden><span aria-hidden="true"></span>'+
    '<input type="range" min="0" max="100" step="1" aria-label="One heartbeat"></div>'
  article.querySelector('.latin').after(panel)
  const [play,speed,step,single]=panel.querySelectorAll('button')
  const note=panel.querySelector('.beat-note')
  const scrub=panel.lastElementChild,slider=scrub.querySelector('input')
  let phase=0,playing=!quiet,slow=false,once=false,previous,selected=''
  const routes=panel.querySelectorAll('.beat-route')
  for(const route of routes)route.onclick=()=>{
    selected=selected===route.dataset.side?'':route.dataset.side
    for(const button of routes)button.setAttribute('aria-pressed',String(button.dataset.side===selected))
    describe(beatFrame(phase).out)
    redraw()
  }
  function describe(out){
    const text=once&&phase===1&&!selected
      ?'One beat complete. Both ventricles have filled again.'
      :flowNote(selected,out,playing&&!slow)
    if(note.textContent!==text)note.textContent=text
  }
  function update(){
    previous=undefined
    single.classList.toggle('active',once&&phase<1)
    scrub.hidden=playing&&!slow
    note.setAttribute('aria-live',playing&&slow?'off':'polite')
    play.innerHTML=playing?icon('Pause')+'Pause':icon('Play')+'Play'
    speed.setAttribute('aria-pressed',String(slow))
    redraw()
  }
  single.onclick=()=>{
    phase=0
    slow=once=playing=true
    update()
  }
  play.onclick=()=>{
    if(phase===1)once=false
    playing=!playing
    update()
  }
  speed.onclick=()=>{slow=!slow;update()}
  step.onclick=()=>{
    playing=false
    once=false
    phase=nextBeatStop(phase)
    update()
  }
  function pause(){
    if(playing){playing=false;update()}
  }
  slider.onpointerdown=pause
  slider.oninput=()=>{
    pause()
    once=false
    phase=slider.valueAsNumber/100
    update()
  }
  update()
  return {
    pause,
    get playing(){return playing},
    remove:()=>marker.remove(),
    setContext(inBody){panel.hidden=inBody;marker.hidden=true;previous=undefined},
    tick(time,running,project,rot){
      if(running&&previous!==undefined){
        phase=advanceBeat(phase,time-previous,slow,once)
        if(once&&phase===1)pause()
      }
      previous=running&&playing?time:undefined
      const frame=beatFrame(phase)
      const {out,travel,pulse}=frame
      if(!scrub.hidden){
        const percent=beatPercent(phase)
        const action=phase===0||phase===1?'Filled':phase===squeezed?'Squeezed':out?'Squeezing':'Filling'
        const description=action+', '+percent+'% of one beat'
        if(scrub.firstElementChild.textContent!==action)scrub.firstElementChild.textContent=action
        if(slider.valueAsNumber!==percent)slider.valueAsNumber=percent
        if(slider.getAttribute('aria-valuetext')!==description)slider.setAttribute('aria-valuetext',description)
      }
      const point=vesselArrow(selected,frame,playing&&!slow,project,rot)
      marker.hidden=!point
      if(point){
        const {centre:[x,y],angle,size,opacity}=point
        marker.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) rotate(${angle}rad) scale(${size/24})`
        marker.style.opacity=opacity
      }
      panel.classList.toggle('pumping',out)
      panel.style.setProperty('--travel',travel)
      describe(out)
      return pulse
    }
  }
}
