import {onSeekLimit} from './lesson-slider.js'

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
export function motionPosition(percent,guided,muscles,mode='',slow=false){
  const layers=(muscles?'':'-bones')+(guided?'':'-plain')
  return {percent,suffix:layers+(mode?'-'+mode:'')+(slow?'-slow':'')}
}
export function sharedMotion(hash,key,motion){
  // Restore pacing without starting playback, even for a repeating lesson.
  const slow=hash.endsWith('-slow')
  if(slow)hash=hash.slice(0,-5)
  const mode=hash.endsWith('-loop')?'loop':hash.endsWith('-steps')?'steps':''
  if(mode)hash=hash.slice(0,-mode.length-1)
  const guided=!hash.endsWith('-plain')
  if(!guided&&!motion.guide)return null
  const pose=guided?hash:hash.slice(0,-6)
  const muscles=!pose.endsWith('-bones')
  if(!muscles&&!motion.hasMuscles)return null
  const percent=sharedPosition(muscles?pose:pose.slice(0,-6),key)
  return percent===null?null:{percent,guided,muscles,mode,slow}
}

// Organ lessons share the same percentage format as joint movements,
// with an explicit mode so a plain article link always keeps its meaning.
export function sharedLesson(hash,key){
  // Older lung links appended the still view to the heartbeat position.
  if(key==='lungs')hash=hash.replace(/^(#lungs@[0-9]{1,3}-beat)@heart$/,'$1')
    .replace(/^(#lungs@[0-9]{1,3}-beat)@body-(male|female)-both$/,'$1-$2')
  // With ureters can be studied before starting the trace. At 0% the
  // trace is already active, with markers and the first caption visible.
  if((key==='kidneys'||key==='bladder')&&hash==='#'+key+'@urinary')return {still:true}
  const breathing=['lungs','diaphragm','trachea','bronchi'].includes(key)
  // Older heart links always resumed in slow motion.
  const normal=key==='heart'&&hash.endsWith('-normal')
  if(normal)hash=hash.slice(0,-7)
  const once=(breathing||key==='heart')&&hash.endsWith('-once')
  if(once)hash=hash.slice(0,-5)
  const guided=!(breathing&&hash.endsWith('-plain'))
  const [position,mode,option,...extra]=(guided?hash:hash.slice(0,-6)).split('-')
  const percent=sharedPosition(position,key)
  if(percent===null||extra.length)return null
  if(key==='lungs'&&mode==='beat'&&guided&&!once){
    if(option===undefined)return {percent,withHeart:true}
    if(option==='male'||option==='female')return {percent,withHeart:true,sex:option}
    return null
  }
  if(key==='heart'&&mode==='beat'&&[undefined,'left','right'].includes(option)){
    return {percent,once,slow:!normal,side:option==='left'?'Left':option==='right'?'Right':''}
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
  while(ms>0&&progress<stop){
    const index=stepIndex(steps,progress)
    const {from,at,approachMs}=steps[index]
    const next=steps[index+1]?.from??1
    // Slow a short movement into a reading stop. Resume normal timing
    // beyond it, even when a single frame crosses the stop.
    const approaching=approachMs&&progress<at
    const end=approaching?at:next
    const rate=Math.min(1/6000,(next-from)/3000,approaching?(at-from)/approachMs:Infinity)
    const remaining=(end-progress)/rate
    if(ms<remaining)return Math.min(stop,progress+ms*rate)
    progress=Math.min(stop,end)
    ms-=remaining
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

// Use the same stops as Step and shared positions, even if a lesson is retimed.
export function lessonLinks(motions){
  const links=new Map()
  for(const {articles,steps} of motions)steps.forEach(({entry,link,at},i)=>{
    if(entry)links.set(entry,{href:'#'+articles[0]+'@'+motionPercent(at),label:link,step:i+1,total:steps.length})
  })
  return links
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
  let guideView
  const box=document.createElement('section')
  box.className='anatomy-motion'
  box.innerHTML='<div><button data-lesson-play></button>'+
    '<button hidden data-lesson-back aria-label="Previous '+motion.name+' step">'+icon('ChevronLeft')+'</button><span hidden></span>'+
    '<button data-lesson-step aria-label="Next '+motion.name+' step">'+icon('Step')+'Step</button></div>'+
    '<div hidden><input type="range" min="0" max="100" step="1" list="motionSteps" aria-label="'+motion.label+' progress">'+
    '<datalist id="motionSteps">'+motion.steps.map(({at})=>'<option value="'+motionPercent(at)+'"></option>').join('')+'</datalist></div>'+
    '<p></p><span role="status" aria-atomic="true"></span><div hidden>'+
    '<button aria-pressed="false" title="Pause at each step to read the explanation">Auto-pause</button>'+
    '<button aria-pressed="false" aria-label="Half speed" title="Play at half speed">0.5×</button>'+
    '<button aria-pressed="false" title="Repeat after the last step">Loop</button>'+
    '<button aria-label="End '+motion.name+' demonstration">'+icon('X')+'</button></div>'
  box.dataset.motion=motion.name
  article.querySelector('.latin').after(box)
  const [play,back,step,autoPause,slow,loop,exit]=box.querySelectorAll('button'),note=box.querySelector('p')
  const status=box.querySelector('[role=status]')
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
  const latin=article.querySelector('.latin')
  // Blood and food journeys visit multiple organs beyond their host article.
  // Keep the article name with its own text, below the active lesson.
  const title=article.querySelector('h2')
  const lessonTitle=['digestion','circulation'].includes(motion.name)?document.createElement('h2'):null
  const related=lessonTitle&&document.createElement('div')
  if(lessonTitle){
    related.className='source-article'
    related.innerHTML=icon('BookOpen')+'Related article'
    lessonTitle.tabIndex=-1
    if(motion.name==='circulation'){
      const prefix=document.createElement('span')
      prefix.textContent='Follow '
      lessonTitle.append(prefix,'blood')
    }else lessonTitle.textContent=motion.label
  }
  const question=motion.question?document.createElement('fieldset'):null
  const answer=question&&document.createElement('output')
  if(question){
    question.className='motion-question'
    const legend=document.createElement('legend')
    legend.textContent=motion.question
    question.append(legend)
    for(const step of motion.steps){
      if(!step.choice)continue
      const button=document.createElement('button')
      button.type='button'
      button.textContent=step.choice
      button.onclick=()=>{
        held=null
        progress=step.at
        set(true,false)
        button.setAttribute('aria-current','true')
        answer.textContent=step.feedback
        question.scrollIntoView({block:'nearest'})
      }
      question.append(button)
    }
    question.append(answer)
  }
  let active=initial!==null,playing=false,progress=(initial?.percent??0)/100,previous
  let muscles=initial?.muscles??true
  let stop=1,guided=initial?.guided??true,speed=1,held=null
  if(initial?.mode==='steps')autoPause.setAttribute('aria-pressed','true')
  if(initial?.mode==='loop')loop.setAttribute('aria-pressed','true')
  if(initial?.slow){
    speed=.5
    slow.setAttribute('aria-pressed','true')
  }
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
    if(held!==null){held=null;stopPlayback()}
  }
  slow.onclick=()=>{
    speed=speed===1 ? .5 : 1
    slow.setAttribute('aria-pressed',String(speed===.5))
  }
  function paint(announce=''){
    const percent=motionPercent(progress)
    if(slider.valueAsNumber!==percent)slider.valueAsNumber=percent
    const index=stepIndex(motion.steps,progress)
    const position=(index+1)+'/'+motion.steps.length
    if(count.textContent!==position)count.textContent=position
    const step=motion.steps[index]
    const text=guideCaption(step,guided,muscles,guideView)
    let measurement=''
    if(angle){
      const degrees=motion.measure(progress),pose=motion.pose?.(progress)
      const value=pose?degrees+'\n'+pose:degrees
      if(angle.textContent!==value)angle.textContent=value
      measurement=', '+degrees+' '+(pose??'bend')
    }
    const description=percent+'%'+measurement+', step '+(index+1)+' of '+motion.steps.length+'. '+text
    if(slider.getAttribute('aria-valuetext')!==description)slider.setAttribute('aria-valuetext',description)
    const changed=note.textContent!==text
    if(changed)note.textContent=text
    // Use one live region. Step can reveal an unchanged caption, while
    // scrubbing already announces the full description via aria-valuetext.
    let message=''
    if(announce==='stop')message=(progress===1&&held===null?'Finished. ':'Paused. ')+description
    if(announce==='step')message=description
    if(announce==='layer'&&changed&&!playing)message=text
    if(status.textContent!==message)status.textContent=message
  }
  function set(on,run,announce=''){
    if(answer&&answer.textContent){
      question.querySelector('[aria-current]').removeAttribute('aria-current')
      answer.textContent=''
    }
    const reframe=on!==active
    active=on;playing=run;previous=undefined
    if(!on){
      guided=muscles=true;held=null
      loop.setAttribute('aria-pressed','false')
      autoPause.setAttribute('aria-pressed','false')
      speed=1
      slow.setAttribute('aria-pressed','false')
    }
    if(lessonTitle&&active!==lessonTitle.isConnected){
      latin.hidden=active&&latin.textContent===title.textContent
      // Move only headings so the slider and buttons retain keyboard focus.
      if(active){
        box.before(lessonTitle)
        box.after(related,title,latin)
        if(question)related.before(question)
      }else{
        lessonTitle.remove()
        question?.remove()
        related.remove()
        box.before(title,latin)
      }
    }
    if(run)updateStop()
    // Dragging the slider changes the pose on every input. Keep the
    // same button and icon until the available action changes.
    if(reframe||!play.firstChild){
      back.hidden=count.hidden=slider.parentElement.hidden=autoPause.parentElement.hidden=note.hidden=!active
    }
    const action=!on?motion.label:run?'Pause':progress===1&&held===null?'Replay':'Resume'
    if(play.textContent!==action)play.innerHTML=icon(run?'Pause':'Play')+action
    paint(announce)
    change(reframe)
  }
  function stopPlayback(){set(true,false,'stop')}
  play.onclick=()=>{
    if(playing)return stopPlayback()
    if(progress===1&&held===null)progress=0
    set(true,true)
  }
  // Seeking to the final pose ends the loop's reading pause, even
  // when the thumb is already at 100% and no input event will fire.
  slider.onpointerdown=()=>{
    if(!playing&&held===null)return
    held=null
    set(true,false)
  }
  onSeekLimit(slider,value=>{
    if(!playing&&held===null)return
    held=null
    progress=value/100
    stopPlayback()
  })
  slider.oninput=()=>{
    held=null
    progress=slider.valueAsNumber/100
    set(true,false)
  }
  function jump(direction){
    held=null
    progress=active?stepTarget(motion.steps,progress,direction):0
    set(true,false,'step')
  }
  back.onclick=()=>jump(-1)
  step.onclick=()=>jump(1)
  exit.onclick=()=>{progress=0;set(false,false);play.focus()}
  set(active,false)
  return {
    // Rotating away from a guide changes the explanation only. Keep
    // the Guides switch and the shared link tied to the user's choice.
    setGuideView(view){if(guideView!==view){guideView=view;paint()}},
    motion,
    pause(){if(playing)stopPlayback()},
    start(paused){set(true,!paused,paused?'step':'');play.focus({preventScroll:true})},
    get position(){
      const mode=autoPause.getAttribute('aria-pressed')==='true'?'steps':
        loop.getAttribute('aria-pressed')==='true'?'loop':''
      return motionPosition(motionPercent(progress),guided,muscles,mode,speed===.5)
    },
    get muscles(){return muscles},
    showMuscles(show){muscles=show;paint('layer')},
    get guided(){return guided},
    showGuides(show){guided=show;paint('layer')},
    get active(){return active},
    tick(time,running){
      if(previous!==undefined&&running&&playing){
        const frame=cycleFrame(motion.steps,progress,held,Math.min(160,time-previous),stop,speed,loop.getAttribute('aria-pressed')==='true')
        progress=frame.progress
        held=frame.held
        if(progress===stop&&held===null)stopPlayback()
        else paint()
      }
      previous=running&&playing?time:undefined
      return progress
    },
    get playing(){return playing}
  }
}

export function guideCaption(step,guided,muscles,guideView){
  if(guided&&guideView==='turn'&&step.turn)return step.turn
  return motionCaption(step,guided&&guideView!=='cropped',muscles)
}
