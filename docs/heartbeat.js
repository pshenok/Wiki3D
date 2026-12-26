// Two teaching stops in one simplified ventricular cycle. The dots
// indicate simultaneous flow, not the transit time of a blood cell.
export const squeezed=.4
export function beatFrame(phase){
  const out=phase>0&&phase<=squeezed
  const t=out?phase/squeezed:(phase===0?1:(phase-squeezed)/(1-squeezed))
  const travel=(1-Math.cos(Math.PI*t))/2
  return {out,travel,pulse:-.057*(out?travel:1-travel)}
}

// Let readers follow one circuit without stopping the other side.
export function flowNote(side,out,fast){
  if(side==='Right'){
    if(fast)return 'The right side sends oxygen-poor blood to the lungs.'
    return out?'The right ventricle pumps blood to the lungs.':'Oxygen-poor blood returns from the body.'
  }
  if(side==='Left'){
    if(fast)return 'The left side sends oxygen-rich blood to the body.'
    return out?'The left ventricle pumps blood into the aorta.':'Oxygen-rich blood returns from the lungs.'
  }
  if(fast)return 'Both sides pump together. Select a path to follow it.'
  return out?'Both ventricles squeeze and push blood out.':'Both ventricles relax and fill with blood.'
}

export function heartbeat(article,icon,quiet,redraw){
  const panel=document.createElement('section')
  panel.className='heartbeat'
  panel.setAttribute('aria-label','Follow one heartbeat')
  const arrow='<i aria-hidden="true"><b></b></i>'
  function route(start,side,end){
    const label=[start,'the '+side.toLowerCase()+' side of the heart',end.toLowerCase()].join(' to ')
    return '<button class="beat-route" data-side="'+side+'" aria-pressed="false" aria-label="'+label+'"><span>'+start+'</span>'+arrow+'<strong>'+side+' heart</strong>'+arrow+'<span>'+end+'</span></button>'
  }
  panel.innerHTML='<div class="beat-controls"><button class="beat-play"></button><button class="beat-speed" aria-pressed="false" aria-label="Slow motion">Slow</button><button class="beat-step" aria-label="Next heartbeat step">'+icon('Step')+'Step</button></div>'+
    route('Body','Right','Lungs')+route('Lungs','Left','Body')+'<div class="beat-note" aria-live="off"></div>'
  article.querySelector('.latin').after(panel)
  const [play,speed,step]=panel.querySelectorAll('button')
  const note=panel.lastElementChild
  let phase=0,playing=!quiet,slow=false,previous,selected=''
  const routes=panel.querySelectorAll('.beat-route')
  for(const route of routes)route.onclick=()=>{
    selected=selected===route.dataset.side?'':route.dataset.side
    for(const button of routes)button.setAttribute('aria-pressed',String(button.dataset.side===selected))
    describe(beatFrame(phase).out)
  }
  function describe(out){
    const text=flowNote(selected,out,playing&&!slow)
    if(note.textContent!==text)note.textContent=text
  }
  function update(){
    previous=undefined
    note.setAttribute('aria-live',playing&&slow?'off':'polite')
    play.innerHTML=playing?icon('Pause')+'Pause':icon('Play')+'Play'
    speed.setAttribute('aria-pressed',String(slow))
    redraw()
  }
  play.onclick=()=>{playing=!playing;update()}
  speed.onclick=()=>{slow=!slow;update()}
  step.onclick=()=>{
    playing=false
    phase=phase<squeezed?squeezed:0
    update()
  }
  update()
  return {
    get playing(){return playing},
    setContext(inBody){panel.hidden=inBody;previous=undefined},
    tick(time,running){
      if(running&&previous!==undefined)phase=(phase+Math.min(160,time-previous)/(slow?5000:850))%1
      previous=running?time:undefined
      const {out,travel,pulse}=beatFrame(phase)
      panel.classList.toggle('pumping',out)
      panel.style.setProperty('--travel',travel)
      describe(out)
      return pulse
    }
  }
}
