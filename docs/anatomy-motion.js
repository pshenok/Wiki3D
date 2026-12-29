export const organLessons=[
  {article:'lungs',label:'Breathe',terms:'lungs breathing inhale exhale diaphragm airflow airways bronchi trachea'},
  {article:'heart',label:'Heartbeat',terms:'heart beat pulse pump blood circulation ventricles aorta'},
  {article:'kidneys',label:'Trace urine',terms:'kidneys ureters bladder urine urinary flow'}
]

export function sharedPosition(hash,key){
  const prefix='#'+key+'@'
  if(!hash.startsWith(prefix))return null
  const value=hash.slice(prefix.length)
  return /^(100|[1-9]?[0-9])$/.test(value)?Number(value):null
}

// The muscle layer and guide overlays can be hidden independently.
// Keep the original percentage-only links as the default view.
export function motionPosition(percent,guided,muscles){
  return {percent,suffix:(muscles?'':'-bones')+(guided?'':'-plain')}
}
export function sharedMotion(hash,key,motion){
  const guided=!hash.endsWith('-plain')
  if(!guided&&!motion.guide)return null
  const pose=guided?hash:hash.slice(0,-6)
  const muscles=!pose.endsWith('-bones')
  if(!muscles&&!motion.hasMuscles)return null
  const percent=sharedPosition(muscles?pose:pose.slice(0,-6),key)
  return percent===null?null:{percent,guided,muscles}
}

// Organ lessons share the same percentage format as joint movements,
// with an explicit mode so a plain article link always keeps its meaning.
export function sharedLesson(hash,key){
  // With ureters can be studied before starting the trace. At 0% the
  // trace is already active, with markers and the first caption visible.
  if((key==='kidneys'||key==='bladder')&&hash==='#'+key+'@urinary')return {still:true}
  const breathing=['lungs','diaphragm','trachea','bronchi'].includes(key)
  const once=(breathing||key==='heart')&&hash.endsWith('-once')
  if(once)hash=hash.slice(0,-5)
  const guided=!(breathing&&hash.endsWith('-plain'))
  const [position,mode,option,...extra]=(guided?hash:hash.slice(0,-6)).split('-')
  const percent=sharedPosition(position,key)
  if(percent===null||extra.length)return null
  if(key==='lungs'&&mode==='beat'&&option===undefined&&guided&&!once){
    return {percent,withHeart:true}
  }
  if(key==='heart'&&mode==='beat'&&[undefined,'left','right'].includes(option)){
    return {percent,once,side:option==='left'?'Left':option==='right'?'Right':''}
  }
  if((key==='kidneys'||key==='bladder')&&mode==='flow'&&option===undefined)return {percent}
  if(breathing&&['in','out'].includes(mode)&&
     (option===undefined||option==='airways')){
    return {percent,once,guided,exhaling:mode==='out',branches:option==='airways'}
  }
  return null
}

export function stepIndex(steps,progress){
  return steps.findLastIndex(step=>progress>=step.from)
}
export function stepTarget(steps,progress,direction){
  const index=stepIndex(steps,progress)
  return steps[(index+direction+steps.length)%steps.length].at
}

// Keep the slider in model coordinates. Stretch short stages so a child
// can read the caption while the corresponding movement is still visible.
export function advanceMotion(steps,progress,ms,stop=1,speed=1){
  ms*=speed
  let index=stepIndex(steps,progress)
  while(ms>0&&progress<stop){
    const end=steps[index+1]?.from??1
    const rate=Math.min(1/6000,(end-steps[index].from)/3000)
    const remaining=(end-progress)/rate
    if(ms<remaining)return Math.min(stop,progress+ms*rate)
    progress=Math.min(stop,end)
    ms-=remaining
    index++
  }
  return progress
}

// The final caption can start at exactly 100%. Give it reading time
// before restarting, without advancing the model past its last pose.
export function cycleFrame(steps,progress,held,ms,stop,speed,loop){
  if(loop&&held!==null){
    held+=ms*speed
    return held>=3000?{progress:0,held:null}:{progress:1,held}
  }
  progress=advanceMotion(steps,progress,ms,stop,speed)
  return {progress,held:loop&&progress===1?0:null}
}

// Match the slider to the current stage. A rounded-up percentage can
// announce the next stage early, especially during the slow final close.
export function motionPercent(progress){
  const nearest=Math.round(progress*100)
  return nearest/100>progress?nearest-1:nearest
}

export function motionCaption(step,guided,muscles){
  if(!muscles&&step.bones)return step.bones
  return guided?step.text:step.plain??step.text
}

// In guided articles the pinned navigation takes space below the lesson.
// A shared position can open directly into playback without a button click.
function fitGuidedLesson(box,slider){
  const text=box.closest('.guideScroll')
  if(!text)return
  function fit(){
    if(!text.clientHeight)return
    // Comparing the intestines adds a color key above the observation.
    // Fit both explanations while keeping the comparison buttons in view.
    const comparing=slider.parentElement.hidden
    const controls=comparing&&text.querySelector('.anatomy-detail:has([data-detail=together])')
    if(comparing&&(!controls||!text.querySelector('.detail-note:not([hidden])')))return
    const target=comparing?text.querySelector('.observe'):box
    const panel=text.getBoundingClientRect(),lesson=target.getBoundingClientRect()
    // Leave the reader's position alone once they scroll past the lesson.
    if(lesson.bottom<=panel.top)return
    const overflow=lesson.bottom+3-panel.bottom
    if(overflow>0){
      const toolbar=text.querySelector('.article-controls')
      const clear=getComputedStyle(toolbar).position==='static'?toolbar.offsetHeight:0
      const shift=Math.max(clear-text.scrollTop,Math.ceil(overflow))
      const room=comparing?controls.getBoundingClientRect().top-panel.top:shift
      if(room>0)text.scrollTop+=Math.min(shift,room)
    }
  }
  box.addEventListener('click',()=>{
    if(slider.parentElement.hidden)text.scrollTop=0
    else fit()
  })
  text.addEventListener('click',event=>{
    const choice=event.target.closest('.anatomy-detail:has([data-detail=together]) button')
    if(!choice)return
    if(choice.dataset.detail)fit()
    else text.scrollTop=0
  })
  const observer=new ResizeObserver(fit)
  observer.observe(box)
  observer.observe(text)
}

export function motionControls(article,icon,motion,change,initial=null){
  const box=document.createElement('section')
  box.className='anatomy-motion'
  box.innerHTML='<div><button></button>'+
    '<button hidden data-lesson-back aria-label="Previous '+motion.name+' step">'+icon('ChevronLeft')+'</button><span hidden></span>'+
    '<button data-lesson-step aria-label="Next '+motion.name+' step">'+icon('Step')+'Step</button></div>'+
    '<div hidden><input type="range" min="0" max="100" step="1" list="motionSteps" aria-label="'+motion.label+' progress">'+
    '<datalist id="motionSteps">'+motion.steps.map(({at})=>'<option value="'+motionPercent(at)+'"></option>').join('')+'</datalist></div>'+
    '<p></p><div hidden>'+
    '<button aria-pressed="false" title="Pause at each step to read the explanation">Auto-pause</button>'+
    '<button aria-pressed="false" aria-label="Half speed" title="Play at half speed">0.5×</button>'+
    '<button aria-pressed="false" title="Repeat after the last step">Loop</button>'+
    '<button aria-label="End '+motion.name+' demonstration">'+icon('X')+'</button></div>'
  article.querySelector('.latin').after(box)
  const [play,back,step,autoPause,slow,loop,exit]=box.querySelectorAll('button'),note=box.querySelector('p')
  const count=box.querySelector('span[hidden]')
  const slider=box.querySelector('input')
  fitGuidedLesson(box,slider)
  // Keep the angle readable when the camera crops or hides the 3D guide.
  // The slider already announces the same measurement to screen readers.
  const angle=motion.measure?document.createElement('span'):null
  if(angle){
    angle.className='motion-angle'
    angle.setAttribute('aria-hidden','true')
    slider.after(angle)
  }
  let active=initial!==null,playing=false,progress=(initial?.percent??0)/100,previous
  let muscles=initial?.muscles??true
  let stop=1,guided=initial?.guided??true,speed=1,held=null
  function updateStop(){
    stop=autoPause.getAttribute('aria-pressed')==='true'
      ?motion.steps.find(step=>step.at>progress)?.at??1
      :1
  }
  // Auto-pause and continuous playback are alternative modes.
  for(const button of [autoPause,loop])button.onclick=()=>{
    const enable=button.getAttribute('aria-pressed')!=='true'
    for(const mode of [autoPause,loop])mode.setAttribute('aria-pressed',String(enable&&button===mode))
    updateStop()
    if(held!==null){held=null;set(true,false)}
  }
  slow.onclick=()=>{
    speed=speed===1 ? .5 : 1
    slow.setAttribute('aria-pressed',String(speed===.5))
  }
  function paint(){
    const percent=motionPercent(progress)
    if(slider.valueAsNumber!==percent)slider.valueAsNumber=percent
    const index=stepIndex(motion.steps,progress)
    const position=(index+1)+'/'+motion.steps.length
    if(count.textContent!==position)count.textContent=position
    const step=motion.steps[index]
    const text=motionCaption(step,guided,muscles)
    let measurement=''
    if(angle){
      const degrees=motion.measure(progress),pose=motion.pose?.(progress)
      const value=pose?degrees+'\n'+pose:degrees
      if(angle.textContent!==value)angle.textContent=value
      measurement=', '+degrees+' '+(pose??'bend')
    }
    const description=percent+'%'+measurement+', step '+(index+1)+' of '+motion.steps.length+'. '+text
    if(slider.getAttribute('aria-valuetext')!==description)slider.setAttribute('aria-valuetext',description)
    if(note.textContent!==text)note.textContent=text
  }
  function set(on,run){
    const reframe=on!==active
    active=on;playing=run;previous=undefined
    if(!on){
      guided=muscles=true;held=null
      loop.setAttribute('aria-pressed','false')
      autoPause.setAttribute('aria-pressed','false')
      speed=1
      slow.setAttribute('aria-pressed','false')
    }
    if(run)updateStop()
    play.innerHTML=icon(run?'Pause':'Play')+(!on?motion.label:run?'Pause':progress===1&&held===null?'Replay':'Resume')
    back.hidden=count.hidden=slider.parentElement.hidden=autoPause.parentElement.hidden=note.hidden=!active
    note.setAttribute('aria-live',run?'off':'polite')
    paint()
    change(reframe)
  }
  play.onclick=()=>{if(progress===1&&held===null)progress=0;set(true,!playing)}
  slider.onpointerdown=()=>{if(playing)set(true,false)}
  slider.oninput=()=>{
    held=null
    progress=slider.valueAsNumber/100
    set(true,false)
  }
  function jump(direction){
    held=null
    progress=active?stepTarget(motion.steps,progress,direction):0
    set(true,false)
  }
  back.onclick=()=>jump(-1)
  step.onclick=()=>jump(1)
  exit.onclick=()=>{progress=0;set(false,false);play.focus()}
  set(active,false)
  return {
    motion,
    pause(){if(playing)set(true,false)},
    start(paused){set(true,!paused);play.focus({preventScroll:true})},
    get position(){return motionPosition(motionPercent(progress),guided,muscles)},
    get muscles(){return muscles},
    showMuscles(show){muscles=show;paint()},
    get guided(){return guided},
    showGuides(show){guided=show;paint()},
    get active(){return active},
    tick(time,running){
      if(previous!==undefined&&running&&playing){
        const frame=cycleFrame(motion.steps,progress,held,Math.min(160,time-previous),stop,speed,loop.getAttribute('aria-pressed')==='true')
        progress=frame.progress
        held=frame.held
        if(progress===stop&&held===null)set(true,false)
        else paint()
      }
      previous=running&&playing?time:undefined
      return progress
    },
    get playing(){return playing}
  }
}
