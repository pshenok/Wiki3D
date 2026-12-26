export function motionControls(article,icon,motion,change){
  const box=document.createElement('section')
  box.className='anatomy-motion'
  box.innerHTML='<div><button></button><button aria-label="Next '+motion.name+' step">'+icon('Step')+'Step</button></div>'+
    '<div hidden><input type="range" min="0" max="100" step="1" aria-label="'+motion.label+' progress">'+
    '<button aria-label="End '+motion.name+' demonstration">'+icon('X')+'</button></div><p></p>'
  article.querySelector('.latin').after(box)
  const [play,step,exit]=box.querySelectorAll('button'),note=box.lastElementChild
  const slider=box.querySelector('input')
  let active=false,playing=false,progress=0,previous
  function paint(){
    const percent=Math.round(progress*100)
    if(slider.valueAsNumber!==percent)slider.valueAsNumber=percent
    const text=motion.caption(progress)
    if(note.textContent!==text)note.textContent=text
  }
  function set(on,run){
    const reframe=on!==active
    active=on;playing=run;previous=undefined
    play.innerHTML=icon(run?'Pause':'Play')+(!on?motion.label:run?'Pause':progress===1?'Replay':'Resume')
    slider.parentElement.hidden=note.hidden=!active
    note.setAttribute('aria-live',run?'off':'polite')
    paint()
    change(reframe)
  }
  play.onclick=()=>{if(progress===1)progress=0;set(true,!playing)}
  slider.onpointerdown=()=>{if(playing)set(true,false)}
  slider.oninput=()=>{
    progress=slider.valueAsNumber/100
    set(true,false)
  }
  step.onclick=()=>{
    progress=active?motion.next(progress):0
    set(true,false)
  }
  exit.onclick=()=>{progress=0;set(false,false);play.focus()}
  set(false,false)
  return {
    motion,
    start(paused){set(true,!paused);play.focus({preventScroll:true})},
    get active(){return active},
    tick(time,running){
      if(previous!==undefined&&running&&playing){
        progress=Math.min(1,progress+Math.min(160,time-previous)/6000)
        if(progress===1)set(true,false)
        else paint()
      }
      previous=running&&playing?time:undefined
      return progress
    },
    get playing(){return playing}
  }
}
