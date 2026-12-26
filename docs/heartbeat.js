// Two teaching stops in one simplified ventricular cycle. The dots
// indicate simultaneous flow, not the transit time of a blood cell.
export const squeezed=.4
export function beatFrame(phase){
  const out=phase>0&&phase<=squeezed
  const t=out?phase/squeezed:(phase===0?1:(phase-squeezed)/(1-squeezed))
  const travel=(1-Math.cos(Math.PI*t))/2
  return {out,travel,pulse:-.057*(out?travel:1-travel)}
}

export function heartbeat(article,icon,quiet,redraw){
  const panel=document.createElement('section')
  panel.className='heartbeat'
  panel.setAttribute('aria-label','Follow one heartbeat')
  const arrow='<i aria-hidden="true"><b></b></i>'
  function route(start,side,end){
    return '<div class="beat-route" role="img" aria-label="'+start+' to the '+side.toLowerCase()+' side of the heart to '+end.toLowerCase()+'"><span>'+start+'</span>'+arrow+'<strong>'+side+' heart</strong>'+arrow+'<span>'+end+'</span></div>'
  }
  panel.innerHTML='<div class="beat-controls"><button class="beat-play"></button><button class="beat-speed" aria-pressed="false" aria-label="Slow motion">Slow</button><button class="beat-step" aria-label="Next heartbeat step">'+icon('Step')+'Step</button></div>'+
    route('Body','Right','Lungs')+route('Lungs','Left','Body')+'<div class="beat-note" aria-live="off"></div>'
  article.querySelector('.latin').after(panel)
  const [play,speed,step]=panel.querySelectorAll('button')
  const note=panel.lastElementChild
  let phase=0,playing=!quiet,slow=false,previous
  function update(){
    previous=undefined
    note.setAttribute('aria-live',playing?'off':'polite')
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
      const text=playing&&!slow?'Both sides pump at the same time.':
        out?'Both ventricles squeeze, sending blood to the lungs and body.':
        'The ventricles relax and fill with blood.'
      if(note.textContent!==text)note.textContent=text
      return pulse
    }
  }
}
