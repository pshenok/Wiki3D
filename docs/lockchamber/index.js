import {quay,windowWall,gateDetails,surface,wheelhouse,draftGuide} from './details.js'
import {scene} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
import {T,metal} from '../lib/forms.js'
import {group,box,plate,cyl,dark,teal,steel} from '../gears/parts.js'
const {PI,cos}=Math
const red=metal(0xd6492b),cream=metal(0xffdfa1),ochre=metal(0xec9c27)
function hull(p,m,length,beam){
  // Waterline viewed from above. The stem sits at the positive end.
  const l=length/2,h=beam/2
  const outline=new T.Shape()
  outline.moveTo(l,0)
  outline.bezierCurveTo(l*.84,h*.91,l*.7,h,l*.43,h)
  outline.lineTo(-l*.85,h)
  outline.quadraticCurveTo(-l,h,-l,.57*h)
  outline.lineTo(-l,-.57*h)
  outline.quadraticCurveTo(-l,-h,-l*.85,-h)
  outline.lineTo(.43*l,-h)
  outline.bezierCurveTo(.7*l,-h,.84*l,-h*.91,l,0)
  for(const [material,depth,y,s,keel] of [[red,.47,-.574,1,.87],[m,.573,-.108,1],[steel,.074,.182,.996]]){
    const piece=plate(p,material,outline,depth,0,0,0,.024)
    piece.rotation.x=-PI/2
    piece.position.set(0,y-depth/2+.024,0)
    piece.scale.set(s,s,1)
    if(keel){
      // Taper the submerged hull towards its keel, flush at the joint.
      const vertices=piece.geometry.attributes.position
      for(let i=0;i<vertices.count;i++){
        const scale=keel+(1-keel)*Math.min(1,(vertices.getZ(i)+.024)/(depth-.05))
        vertices.setXY(i,vertices.getX(i)*scale,vertices.getY(i)*scale)
      }
      piece.geometry.computeVertexNormals()
    }
  }
}
// At either end, hold the gates open and pause at equal levels with
// the gates closed. Step can then land on each of those distinct states.
const hold=.35,closed=1.28,fillStart=1.62
const progress=(x,start,end)=>Math.min(1,Math.max(0,(x-start)/(end-start)))
const ease=x=>.5-.5*cos(PI*x)
function cycle(t){
  const u=t%12
  const distance=Math.min(u,12-u)
  const fraction=ease(progress(distance,fillStart,6-fillStart))
  const phase=distance<=fillStart?0:distance>=6-fillStart?2:u<6?1:3
  return {distance,fraction,phase}
}

// Compare opposite flows at the same height, then check each end with
// the matching gates open. Step still visits the closed-gate holds.
export const waterStages=[
  ['Low',0,'The water levels match across the lower gates.'],
  ['Fill',3,'Water enters from the upper canal and lifts the boat.'],
  ['High',6,'The water levels match across the upper gates.'],
  ['Drain',9,'Water drains into the lower canal and the boat moves down.']
]
// Compare the same gap between the upper leaves in both directions.
const midSwing=(hold+closed)/2
export const gateStages=[
  ['Closed',4.5,'The levels match. The dashes mark the boat’s width.'],
  ['Opening',6-midSwing,'The gap widens. Do both dashed lines fit yet?'],
  ['Open',6,'Both lines fit. The gap is wider than the boat.'],
  ['Closing',6+midSwing,'The gap narrows as the leaves form a V.']
]
export function upperStage(t){
  const delta=6-cycle(t).distance
  if(delta>=closed)return 0
  if(delta<=hold)return 2
  return t%12<6?1:3
}
// Use a common scale for both bars, measured from the same keel and
// chamber floor as the vertical marks in the cutaway.
function draftComparison(panel,measure){
  const key=document.createElement('section')
  key.className='lock-draft'
  key.setAttribute('aria-label','Compare the white and yellow bars')
  key.innerHTML='<div>Draft<i></i>Same</div><div>Gap below<i></i><b></b></div>'
  panel.lastElementChild.replaceWith(key)
  const [draft,gap]=key.querySelectorAll('i')
  const note=key.querySelector('b')
  const max=measure(1).gap
  draft.style.transform='scaleX('+(measure(0).draft/max)+')'
  let previous
  return (phase,fraction)=>{
    if(fraction!==previous){
      previous=fraction
      gap.style.transform='scaleX('+(measure(fraction).gap/max)+')'
    }
    const text=['Smallest','Growing','Largest','Shrinking'][phase]
    if(note.textContent!==text)note.textContent=text
  }
}
export function gateChoiceKey(index,key,count=3){
  if(key==='Home')return 0
  if(key==='End')return count-1
  if(key==='ArrowLeft')return (index+count-1)%count
  if(key==='ArrowRight')return (index+1)%count
}

// Stage controls preview the selected pose immediately. Quiz answers
// wait for Enter, Space or a click so browsing never submits a guess.
function bindGateKeys(group,choices,select){
  group.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight Home End')
  group.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing)return
    const index=[...choices].indexOf(e.target)
    if(index<0)return
    const target=gateChoiceKey(index,e.key,choices.length)
    if(target===undefined)return
    e.preventDefault()
    choices[target].focus()
    if(select)choices[target].click()
  }
}

// Stop before either pair swings, so an open gate never gives away the answer.
export const gateQuestions=[3,4.5,9,10.5]
export function matchingGate(time){
  const {fraction}=cycle(time)
  return fraction===1?'Upper':fraction===0?'Lower':'Neither'
}
// Scrub only the next action. Skip the playback holds so the model
// responds as soon as the slider moves, even for a closed gate.
export function gateResultTime(round,percent){
  const t=gateQuestions[round]
  if(percent===0)return t
  if(percent===100)return t+1.5
  const end=t<6?6:12
  const [a,b]=matchingGate(t)==='Neither'?[t,end-fillStart]:[end-closed,end-hold]
  return a+(b-a)*percent/100
}
// Describe the paused scene without requiring the blue and yellow markers.
export function gateClue(time){
  const {phase}=cycle(time)
  return [
    'The water is at its lowest point.',
    'The water is rising between the two canal levels.',
    'The water is at its highest point.',
    'The water is falling between the two canal levels.'
  ][phase]
}
const r=1.254,back=.412,span=2.068
const hullLength=2.227,beam=1.113
const planScale=15/r,planBeam=beam*planScale
const gateOpening=delta=>1-ease(progress(delta,hold,closed))
// The side view makes a gate look almost edge-on. Project the same
// hinges and leaves from above so the widening passage stays visible.
function gateAngle(delta){
  return PI-(1-gateOpening(delta))*Math.atan2(r,back)
}
export function gatePlan(time){
  const {distance,phase}=cycle(time)
  const angle=gateAngle(phase===2?6-distance:distance)
  const length=planScale*Math.hypot(r,back)
  const dy=length*Math.sin(angle)
  // Compare the gap between the leaves with the boat at the same scale.
  // Keep the band inside the three-pixel gate strokes as they fold back.
  const opening=Math.max(0,30-2*dy-3)
  return {x:36+length*cos(angle),dy,opening}
}
export function gateHint(time,choice){
  const {phase}=cycle(time)
  if(phase===0)return choice==='Upper'?'Still below the upper canal.':'At the bottom. One end matches.'
  if(phase===2)return choice==='Lower'?'Still above the lower canal.':'At the top. One end matches.'
  return (phase===1?'Rising. ':'Falling. ')+(choice==='Upper'?
    'Still below the upper canal.':'Still above the lower canal.')
}
// Side view of the three pools. The chamber follows the same eased
// fraction as the boat. Join the waterlines only at an exact match.
export function gateElevation(time,choice){
  const {fraction,phase}=cycle(time)
  const y=32-24*fraction,match=matchingGate(time)
  // Compare the end the reader tried. During replay measure the
  // remaining difference at the end the boat is travelling toward.
  const upper=choice?choice==='Upper':phase===1
  // At an endpoint, contrast the attempted gate's remaining drop with
  // the continuous white line across the matching end.
  const triedGate=choice==='Upper'||choice==='Lower'
  const gap=match==='Neither'||(triedGate&&choice!==match)
    ?{x:upper?9:55,canal:upper?8:32}:null
  // At the same height the boat can be rising or falling. The arrow
  // follows the hull until the water meets the destination canal.
  const direction=phase===1?'up':phase===3?'down':null
  return {y,match,gap,direction}
}
// Slider travel measures time. Report the eased motion of the model and
// reserve the endpoint messages for a true level match or open gate.
export function gateResultText(time){
  const {phase,distance,fraction}=cycle(time)
  const percent=value=>Math.max(1,Math.min(99,Math.round(value*100)))
  if(phase===1||phase===3){
    const up=phase===1
    return 'Boat '+percent(up?fraction:1-fraction)+'% of the way '+(up?'up':'down')+'. Gates stay shut.'
  }
  const side=phase===2?'Upper':'Lower'
  const open=gateOpening(phase===2?6-distance:distance)
  if(open===0)return 'The levels match at the '+side.toLowerCase()+' gates.'
  if(open===1)return 'The '+side.toLowerCase()+' gates are open. The boat can pass.'
  // A half swing does not clear half the channel. Compare the drawn
  // passage with the boat, but wait for full opening before passing.
  const gap=gatePlan(time).opening>planBeam?'The gap is wider than the boat.':'The gap is too narrow.'
  return side+' gates '+percent(open)+'% open. '+gap
}
// Allow four seconds to watch one action. Play at the endpoint replays it.
export function advanceGate(percent,seconds){
  return Math.min(100,(percent===100?0:percent)+25*seconds)
}
// Step through the same four seconds in one-second stops. After a
// manual seek, land on the next stop so comparisons are repeatable.
export function gateStep(percent){
  return percent>=100?0:(Math.floor(percent/25)+1)*25
}
function gateChallenge(panel,controls,caption,refresh){
  const start=document.createElement('button')
  start.textContent='Try the gate challenge'
  const quiz=document.createElement('section')
  quiz.className='lock-quiz'
  quiz.hidden=true
  quiz.innerHTML=`<strong id="lock-question">Which gates can open now?</strong>
    <div role="group" aria-labelledby="lock-question" aria-describedby="lock-clue">
      <button>Upper</button><button>Lower</button><button>Neither</button>
    </div>
    <div class="gate-scrub" hidden>
      <input type="range" min="0" max="100" value="0">
      <svg viewBox="0 0 64 44" aria-hidden="true">
        <title>Gate leaves seen from above</title>
        <rect x="0" y="2" width="64" height="38" rx="5" fill="#104563"/>
        <path d="M2 5H62M2 37H62" stroke="#7a9bb1" stroke-width="3"/>
        <rect class="plan-opening" x="2" width="60" fill="#51d9ff" opacity=".42"/>
        <path d="M2 ${21-planBeam/2}H62M2 ${21+planBeam/2}H62" stroke="white" stroke-dasharray="3 2"/>
        <g class="plan-gates">
          <path class="leaves" stroke="#ffd166" stroke-width="3" stroke-linecap="butt"/>
          <g fill="#fff" stroke="#102136"><circle cx="36" cy="6" r="3"/><circle cx="36" cy="36" r="3"/></g>
        </g>
        <g class="plan-boat">
          <path d="M-1 -.57Q-1 -1 -.85 -1H.43C.7 -1 .84 -.91 1 0C.84 .91 .7 1 .43 1H-.85Q-1 1 -1 .57Z" fill="#ff714e"/>
          <rect x="-.68" y="-.66" width=".84" height="1.32" rx=".13" fill="#ffe3ac"/>
          <path d="M-.12 -.52V.52" stroke="#102b40" stroke-width=".14"/>
        </g>
      </svg>
      <svg class="lock-height" viewBox="0 0 64 44" aria-hidden="true">
        <title>Chamber water between the upper and lower canals</title>
        <rect y="2" width="64" height="40" rx="5" fill="#102b40"/>
        <path d="M1 8H18V40H1ZM46 32H63V40H46Z" fill="#167da2"/>
        <path d="M1 8H18M46 32H63" stroke="#98eeff" stroke-width="2"/>
        <rect class="pool" x="19" width="26" fill="#198fb6"/>
        <path d="M18 4V40M46 4V40" stroke="#ffd166" stroke-width="3"/>
        <g class="lock-boat" stroke="#102b40" stroke-linejoin="round">
          <path class="lift-arrow" fill="#ffdd61" d="M32 4L37 9H34V13H30V9H27Z"/>
          <path d="M27 -3V-7H34V-3Z" fill="#ffe3ac"/>
          <path d="M24 -4H40L36 1H25Z" fill="#ff714e"/>
        </g>
        <line class="chamber-level" x1="20" x2="44" stroke="white" stroke-width="2"/>
        <path class="level-gap" fill="none" stroke="white" stroke-width="2"/>
        <path class="match" stroke="white" stroke-width="3"/>
      </svg>
    </div>
    <div class="lock-feedback"><output id="lock-clue"></output></div>
    <div><button>Back to stages</button><button>Next level</button></div>`
  panel.append(start,quiz)
  const choices=quiz.querySelectorAll('[role=group] button')
  const note=quiz.querySelector('output')
  const [back,next]=quiz.lastElementChild.children
  const prompt=quiz.querySelector('strong')
  const group=quiz.querySelector('[role=group]')
  const slider=quiz.querySelector('input')
  const scrub=slider.parentElement
  const plan=scrub.querySelector('svg')
  const leaves=plan.querySelector('.leaves')
  const passage=plan.querySelector('.plan-opening')
  const elevation=scrub.querySelector('.lock-height')
  const pool=elevation.querySelector('.pool')
  const boat=elevation.querySelector('.lock-boat')
  const lift=boat.querySelector('.lift-arrow')
  const line=elevation.querySelector('.chamber-level')
  const gap=elevation.querySelector('.level-gap')
  const match=elevation.querySelector('.match')
  const actions=['Fill the lock from the upper canal','Open the upper gates','Drain the lock into the lower canal','Open the lower gates']
  const stages=['Fill from upper canal','Upper gates','Drain to lower canal','Lower gates']
  let round=-1,time,position=0
  function resultPrompt(playing){
    const state=playing?'Playing':position===100?'Play again':position===0?'Play or Step':'Paused'
    const text=state+' · '+stages[round]
    if(prompt.textContent!==text)prompt.textContent=text
  }
  function drawLevels(choice){
    const level=gateElevation(time,choice)
    if(level.gap){
      const {x,canal}=level.gap
      const edge=x<32?18:46
      gap.setAttribute('stroke',choice?'#ffd166':'white')
      gap.setAttribute('d','M'+(x-4)+' '+canal+'h8M'+x+' '+canal+'V'+level.y+'H'+edge)
    }
    gap.toggleAttribute('hidden',!level.gap)
    pool.setAttribute('y',level.y)
    pool.setAttribute('height',40-level.y)
    // Keep the waterline continuous across the hull at a level match.
    boat.setAttribute('transform','translate(0 '+level.y+')')
    lift.toggleAttribute('hidden',!level.direction)
    if(level.direction==='down')lift.setAttribute('transform','translate(0 -5) scale(1 -1)')
    else lift.removeAttribute('transform')
    line.setAttribute('y1',level.y)
    line.setAttribute('y2',level.y)
    match.toggleAttribute('hidden',level.match==='Neither')
    match.setAttribute('d',level.match==='Upper'?'M1 8H44':'M20 32H63')
  }
  function seek(percent){
    position=percent
    if(slider.valueAsNumber!==Math.floor(percent))slider.value=Math.floor(percent)
    time=gateResultTime(round,percent)
    if(plan.hasAttribute('hidden')){
      drawLevels()
    }else{
      const {x,dy,opening}=gatePlan(time)
      passage.setAttribute('y',21-opening/2)
      passage.setAttribute('height',opening)
      leaves.setAttribute('d','M36 6L'+x+' '+(6+dy)+'M36 36L'+x+' '+(36-dy))
    }
    const text=(percent===0?'Right! ':'')+gateResultText(time)
    // The replay starts halfway through a lift or drop. The slider
    // measures elapsed time, while the readout measures boat travel.
    const value='Replay '+slider.value+'%. '+text
    if(slider.getAttribute('aria-valuetext')!==value)slider.setAttribute('aria-valuetext',value)
    if(note.textContent!==text)note.textContent=text
  }
  let replaying=false
  slider.onpointerdown=()=>refresh(true,time)
  // At a range limit the browser emits no input event. Pause even then,
  // snapping a fractional first frame back to the displayed zero.
  slider.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
    const keys=slider.value==='0'?['Home','ArrowLeft','ArrowDown','PageDown']:
      slider.value==='100'?['End','ArrowRight','ArrowUp','PageUp']:null
    if(keys?.includes(e.key))scrubToSlider()
  }
  slider.oninput=scrubToSlider
  function scrubToSlider(){
    replaying=false
    note.setAttribute('aria-live','off')
    seek(slider.valueAsNumber)
    refresh(true,time)
  }
  function advance(t,elapsed){
    if(round<0||scrub.hidden)return
    // Reset moves the clock outside this action. Do not start the full
    // cycle when the reader only asked to watch a single result.
    if(t!==time){
      refresh(true,t)
      return t
    }
    const percent=advanceGate(position,elapsed)
    // Step enables announcements. Mute the moving readout before the
    // first replay frame, even when resuming from a partial step.
    if(!replaying||percent===100)note.setAttribute('aria-live',percent===100?'polite':'off')
    replaying=percent<100
    seek(percent)
    if(percent===100)refresh(true,time)
    return time
  }
  function nextStep(t){
    if(round<0||scrub.hidden||t!==time)return
    replaying=false
    note.setAttribute('aria-live','polite')
    seek(gateStep(position))
    return time
  }
  function clearAttempt(){
    for(const choice of choices)choice.removeAttribute('aria-describedby')
  }
  function show(index){
    clearAttempt()
    scrub.append(elevation)
    replaying=false
    round=index
    controls.hidden=caption.hidden=start.hidden=index>=0
    quiz.hidden=index<0
    if(index<0)return
    note.setAttribute('aria-live','polite')
    note.textContent=gateClue(gateQuestions[index])
    prompt.textContent='Which gates can open now?'
    next.textContent=index===gateQuestions.length-1?'Try again':'Next level'
    scrub.hidden=next.hidden=true
    group.hidden=false
    time=gateQuestions[index]
    refresh(true,time)
    // The start button can be scrolled to the top of a short article.
    // Reveal the entire question below the sticky toolbar.
    choices[0].focus({preventScroll:true})
    quiz.scrollIntoView({block:'nearest'})
  }
  start.onclick=()=>show(0)
  back.onclick=()=>{
    show(-1)
    refresh(true,time)
    // After scrolling the exercise, the start button can still be visible
    // while all four stages are hidden behind the article toolbar.
    start.focus({preventScroll:true})
    panel.scrollIntoView({block:'nearest'})
  }
  next.onclick=()=>show((round+1)%gateQuestions.length)
  bindGateKeys(group,choices,false)
  for(const button of choices)button.onclick=()=>{
    const answer=matchingGate(gateQuestions[round])
    const correct=button.textContent===answer
    clearAttempt()
    next.hidden=!correct
    if(correct){
      group.hidden=true
      scrub.append(elevation)
      slider.ariaLabel=actions[round]
      plan.toggleAttribute('hidden',answer==='Neither')
      if(answer!=='Neither'){
        // Keep the bow pointing downstream. Pan the same overhead view
        // to the active gate, with the boat on the chamber side.
        const upper=answer==='Upper',hinge=upper?20:48
        const center=hinge+(upper?span:-span)*planScale
        leaves.parentElement.setAttribute('transform','translate('+(hinge-36)+' 0)')
        plan.querySelector('.plan-boat').setAttribute('transform',
          'translate('+center+' 21) scale('+hullLength*planScale/2+' '+planBeam/2+')')
      }
      elevation.toggleAttribute('hidden',answer!=='Neither')
      scrub.hidden=false
      // The focused slider already announces each measurement.
      note.setAttribute('aria-live','off')
      seek(0)
      resultPrompt(false)
      refresh(true,time)
      slider.focus()
    }else{
      // Offer a side view only after a guess. Keep the paused model
      // and the answer buttons in place for a second comparison.
      prompt.textContent='Try again. Which gates?'
      note.parentElement.append(elevation)
      elevation.removeAttribute('hidden')
      drawLevels(button.textContent)
      note.textContent=gateHint(time,button.textContent)
      button.setAttribute('aria-describedby',note.id)
    }
  }
  // Before an answer, Play and Step use the full cycle. After a
  // correct answer they stay in the round until Reset or Back.
  function update(t,playing){
    if(round<0)return
    if(t!==time||playing&&scrub.hidden)show(-1)
    else if(!scrub.hidden){
      if(replaying&&!playing){
        replaying=false
        note.setAttribute('aria-live','polite')
      }
      resultPrompt(playing)
    }
  }
  return {advance,nextStep,update}
}
function levelComparison(article,id,refresh,measure,clearsHull){
  // The guided journey already has its own prediction prompt.
  const gates=id==='gates'
  if((!gates&&id!=='water'&&id!=='vessel')||article.classList.contains('guided'))return
  const stages=gates?gateStages:waterStages
  const panel=document.createElement('div')
  panel.className=gates?'lock-levels lock-gates':'lock-levels'
  panel.innerHTML='<div role="group" aria-label="Choose a lock stage and pause"></div><span></span>'
  const [controls,caption]=panel.children
  const compare=id==='vessel'?draftComparison(panel,measure):null
  const buttons=stages.map(([name,time])=>{
    const button=document.createElement('button')
    button.textContent=name
    button.onclick=()=>refresh(true,time)
    controls.append(button)
    return button
  })
  bindGateKeys(controls,buttons,true)
  const challenge=id==='water'?gateChallenge(panel,controls,caption,refresh):null
  article.querySelector('.latin').after(panel)
  let previous,previousIndex
  function draw(t,shown,playing){
    challenge?.update(t,playing)
    const {phase,fraction}=cycle(t)
    compare?.(phase,fraction)
    const index=gates?upperStage(t):phase
    let text=stages[index][2]
    if(gates){
      if(phase!==2)text='The upper gates stay shut while the levels differ.'
      // Give a stable reading at any pause, without flashing a second
      // caption during the last fraction of a moving stroke.
      else if(!playing&&(index===1||index===3))text=clearsHull()
        ?'Both lines fit. The gates are partly open.'
        :'Too narrow. The gates cross the dashed lines.'
    }
    if(text===previous&&index===previousIndex)return
    previous=text
    previousIndex=index
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
    if(!compare)caption.textContent=text
  }
  draw.advance=challenge?.advance
  draw.nextStep=challenge?.nextStep
  return draw
}

// Both halfway snapshots have the same height. Show which way it is moving.
function motionArrow(parent,name,x,y,z){
  const arrow=group(parent,null,x,y,z)
  arrow.name=name
  const shape=new T.Shape()
  shape.moveTo(0,.255)
  for(const [x,y] of [[.194,.038],[.068,.038],[.068,-.225],[-.068,-.225],[-.068,.038],[-.194,.038]])shape.lineTo(x,y)
  shape.closePath()
  for(const [color,z,size] of [[0x0b283c,0,1.28],[0xffdd61,.014,1]]){
    const material=new T.MeshBasicMaterial({color})
    plate(arrow,material,shape,.012,0,0,z,0).scale.set(size,size,1)
  }
  return arrow
}

// A schematic on the front window shows which hidden passage is in use.
// The upper pool is at negative x. Both flows run toward positive x.
function passageGuide(parent,span){
  const guide=group(parent,null,0,0,1.51)
  guide.name='activePassage'
  const path=new T.CurvePath()
  const v=(x,y)=>new T.Vector3(x,y,0)
  const a=v(-1,-.86),b=v(-1,-1.31),c=v(-.68,-1.63)
  const d=v(.68,-1.63),e=v(1,-1.31),f=v(1,-.86)
  path.add(new T.LineCurve3(a,b))
  path.add(new T.QuadraticBezierCurve3(b,v(-1,-1.63),c))
  path.add(new T.LineCurve3(c,d))
  path.add(new T.QuadraticBezierCurve3(d,v(1,-1.63),e))
  path.add(new T.LineCurve3(e,f))
  guide.add(new T.Mesh(new T.TubeGeometry(path,48,.154,12,false),
    new T.MeshStandardMaterial({color:0x12789e,roughness:.65})))
  const shape=new T.Shape()
  shape.moveTo(-.1,.104)
  for(const [x,y] of [[.025,.104],[.13,0],[.025,-.104],[-.1,-.104],[0,0]])shape.lineTo(x,y)
  shape.closePath()
  const first=plate(guide,new T.MeshBasicMaterial({color:0xd7ffff}),shape,.012,0,0,0,0)
  const arrows=[first,first.clone(),first.clone(),first.clone()]
  guide.add(...arrows.slice(1))
  return (id,{phase,fraction})=>{
    guide.visible=id==='water'&&(phase===1||phase===3)
    if(!guide.visible)return
    guide.position.x=phase===1?-span:span
    const progress=phase===1?fraction:1-fraction
    arrows.forEach((arrow,i)=>{
      // At the halfway Step, one arrow points down and another points up.
      const u=(progress+(i+.5)/arrows.length)%1
      const tangent=path.getTangentAt(u)
      arrow.position.copy(path.getPointAt(u))
      arrow.position.z=.16
      arrow.rotation.z=Math.atan2(tangent.y,tangent.x)
      arrow.scale.setScalar(Math.min(1,u*16,(1-u)*16))
    })
  }
}

export function create(){
  // Keep the canal banks level and stationary while the chamber fills.
  const w=exhibit([0,0.106,0,10.28,5.3,0,.39],{sway:0})
  // Eight snapshots per round trip, including both open gates and mid-lift.
  w.interval=12/8
  // The gate camera only sees the upper pair. Skip the lower gate holds
  // and spend those two steps on the opening and closing swings instead.
  const stops=[3,...gateStages.map(([,time])=>time),7.5,9,12]
  w.nextStep=(t,id)=>{
    const elapsed=t%12
    // The hull stays at the same height throughout each gate swing.
    // In the draft comparison, skip those holds and show the next lift stage.
    if(id==='vessel'){
      const {phase}=cycle(t)
      if(phase===0)return t-elapsed+(elapsed>6?15:3)
      if(phase===2)return t-elapsed+9
      return (Math.floor(t/3)+1)*3
    }
    if(id!=='gates')return
    return t-elapsed+(stops.find(stop=>stop>elapsed+1e-6)??12)
  }
  // A level match is necessary for opening, but the gates may still be shut.
  w.status=t=>{
    const {distance,phase}=cycle(t)
    const high=phase===2
    const delta=high?6-distance:distance
    if(delta>=closed)return phase
    const open=high?7:4
    if(delta<=hold)return open
    const opening=high?t%12<6:t%12>6
    return open+(opening?1:2)
  }
  let state
  w.motion.push(t=>{state=cycle(t)})
  w.shadowExtent=4.9
  const a=w.detail('gates',[-2.068,1.18,-1.254],[-2.47,.52,0,4.15,3.63,PI/2,1.06])
  // Frame the full lift from the bottom of the bypass to the cabin roof.
  // Use one center throughout so only the boat and water move vertically.
  const b=w.detail('water',[2.95,-.721,1.378],[0,-.03,0,9.4,3.83,0,.18])
  const c=w.detail('vessel',[-0.144,0.331,0.16],[0,.2,0,4.55,3.12,0,0])

  // The positive X direction runs from the upper pool to the lower pool.
  const nearWall=group(a)
  nearWall.name='nearWall'
  quay(a,-1)
  const highLevel=.763,lowLevel=-.721
  const gauges=windowWall(nearWall,span,highLevel,lowLevel)
  const blue=new T.MeshStandardMaterial({vertexColors:true,roughness:.78})
  blue.userData.literalRGB=true
  const surfaces=[]
  const {batch}=scene()
  const leafLength=Math.hypot(r,back)
  let upperLeaf
  const upper=new T.Vector2(),lower=new T.Vector2()
  // Project each water sample onto the nearest gate leaf. The two leaves
  // mirror each other until the vessel cutaway hides the front pair.
  function gateLight(x,z){
    const axis=x<0?upper:lower
    const dx=x-(x<0?-span:span)
    const dz=r+(nearWall.visible?-Math.abs(z):z)
    const along=Math.max(0,Math.min(leafLength,dx*axis.x+dz*axis.y))
    const distance2=(dx-along*axis.x)**2+(dz-along*axis.y)**2
    return 1-.56/(1+22*distance2)**2
  }
  const line=new T.MeshBasicMaterial({color:0x91ffff})
  // The three water surfaces meet on the actual V of each gate.
  function reach(i){
    const geo=new T.BoxGeometry(1,1,2.596,1,1,2)
    const attr=geo.attributes.position
    for(let j=0;j<attr.count;j++){
      const dx=-back*(1-Math.abs(attr.getZ(j))/1.298)
      const ends=[-4.371,-span+dx,span+dx,4.371]
      attr.setX(j,ends[i+Number(attr.getX(j)>0)])
    }
    // Replace the flat top face with the shared rippled surface at the
    // exact same height. Both renderers consume the index buffer.
    const top=geo.groups[2]
    const indices=Array.from(geo.index.array)
    indices.splice(top.start,top.count)
    geo.clearGroups()
    geo.setIndex(indices)
    const depth=new T.BufferAttribute(new Float32Array(attr.count*3),3)
    for(let j=0;j<attr.count;j++){
      const value=attr.getY(j)>0?1:.09
      depth.setXYZ(j,.004*value,.315*value,.59*value+.028)
    }
    geo.setAttribute('color',depth)
    geo.computeVertexNormals()
    const block=new T.Mesh(geo,blue)
    const ends=[-4.371,-span,span,4.371]
    surfaces.push(surface(block,i,ends[i],ends[i+1],back,gateLight))
    const width=ends[i+1]-ends[i]
    const mark=box(block,line,width,.044,.012,ends[i]+width/2,.5,1.378)
    mark.name='level'
    surfaces.push(()=>{
      mark.scale.y=1/block.scale.y
      mark.visible=nearWall.visible
    })
    b.add(block)
    return block
  }
  for(const end of [-1,1]){
    const high=end<0
    const axis=high?upper:lower
    const level=high?highLevel:lowLevel
    const block=reach(high?0:2)
    block.scale.y=1.235+level
    block.position.y=(level-1.235)/2
    for(const s of [-1,1]){
      const g=group(s>0?nearWall:a,null,end*span,0,s*r)
      g.name='gate'
      if(high&&s<0)upperLeaf=g
      gateDetails(g,leafLength)
      // Bevel the meeting ends so the two leaves share one closing plane.
      function beam(parent,material,height,depth,y,inset=0){
        const part=box(parent,material,leafLength,height,depth,leafLength/2,y,0)
        const {position}=part.geometry.attributes
        for(let j=0;j<position.count;j++){
          const x=position.getX(j)
          if(x>0)position.setX(j,x-inset-s*back/r*position.getZ(j))
        }
        part.geometry.computeVertexNormals()
        return part
      }
      // The open leaf must clear the pool face behind the glass.
      beam(g,teal,2.268,.108,-.024).name='leaf'
      beam(g,ochre,.087,.129,1.138)
      // Each pivot and its braces share a material and move together.
      const frame=group(g)
      frame.name='frame'
      cyl(frame,dark,.058,2.49,0,-.018,0,16,'y')
      // Recess the braces slightly to avoid flicker against the cutaway end face.
      for(const y of [-.942,-.472,0,.472,.942])beam(frame,dark,.068,.144,y,.01)
      batch(frame)
      if(high){
        const arrow=motionArrow(g,'swing',leafLength*.72,1.23,0)
        arrow.rotation.x=-PI/2
        w.motion.push((t,id)=>{
          const delta=6-state.distance
          arrow.visible=id==='gates'&&delta>hold&&delta<closed
          // The tangent at each leaf points toward its wall as it opens.
          arrow.rotation.z=(t%12<6?s:-s)>0?0:PI
        })
      }
      w.motion.push(()=>{
        const delta=high?6-state.distance:state.distance
        g.rotation.y=s*gateAngle(delta)
        if(s<0)axis.set(cos(g.rotation.y),-Math.sin(g.rotation.y))
      })
    }
  }
  const middle=reach(1)
  // Reveal the hull through the water only in the vessel cutaway.
  const water=[blue,...b.getObjectsByProperty('name','ripples').map(o=>o.material)]
  const floor=box(b,dark,8.742,.06,2.596,0,-1.265,0)
  floor.name='chamberFloor'
  floor.visible=false
  const passage=passageGuide(b,span)
  const direction=motionArrow(b,'levelDirection',1.47,0,1.43)
  const boat=group(c)
  hull(boat,red,hullLength,beam)
  // Project the hull edges onto the matched water surfaces. Let the
  // actual leaves occlude the dashes until the gap clears both sides.
  const widthGuide=group(a)
  widthGuide.name='boatWidth'
  const edge=new T.Box3().setFromObject(boat).max.z
  const white=new T.MeshBasicMaterial({color:0xffffff})
  for(const side of [-1,1])for(let i=0;i<11;i++){
    box(widthGuide,white,.154,.018,.054,-hullLength/2-.12-i*.25,highLevel+.03,side*edge)
  }
  batch(widthGuide)
  const lift=.146
  boat.scale.y=.51
  // The lower edge of the stripe sits at the surface throughout the lift.
  const stripe=box(boat,cream,.53,.086,.022,0,.043-lift/boat.scale.y,.586)
  stripe.name='waterline'
  const keel=new T.Box3().setFromObject(boat).min.y
  const floorY=new T.Box3().setFromObject(floor).max.y
  const measure=draftGuide(c,floorY)
  const levelAt=fraction=>lowLevel+(highLevel-lowLevel)*fraction
  const draft=-lift-keel
  w.vesselMeasurements=fraction=>({draft,gap:levelAt(fraction)-draft-floorY})
  // Both leaves mirror one another. Check one track at dash height
  // on pause, including the braces that protrude past the bevel.
  const track=new T.Raycaster(new T.Vector3(0,highLevel+.03,-edge),new T.Vector3(-1,0,0),0,span+leafLength+.2)
  let checkedAngle,clear
  w.clearsHull=()=>{
    if(checkedAngle!==upperLeaf.rotation.y){
      upperLeaf.updateWorldMatrix(true,true)
      clear=track.intersectObject(upperLeaf).length===0
      checkedAngle=upperLeaf.rotation.y
    }
    return clear
  }
  w.articleDiagram=(article,id,refresh)=>levelComparison(article,id,refresh,w.vesselMeasurements,w.clearsHull)
  wheelhouse(boat)
  w.motion.push((t,id)=>{
    widthGuide.visible=id==='gates'&&state.phase===2
    const cutaway=id==='vessel'
    nearWall.visible=!cutaway
    floor.visible=cutaway
    if(blue.transparent!==cutaway){
      for(const mat of water){
        mat.transparent=cutaway
        mat.opacity=cutaway?.48:1
        mat.depthWrite=!cutaway
        mat.needsUpdate=true
      }
    }
    const y=levelAt(state.fraction)
    gauges(!id||id==='water',y)
    passage(id,state)
    direction.visible=(!id||id==='water'||cutaway)&&(state.phase===1||state.phase===3)
    direction.position.y=y
    direction.rotation.z=state.phase===3?PI:0
    middle.position.y=(y-1.235)/2
    middle.scale.y=y+1.235
    boat.position.y=y+lift
    measure(cutaway,y,boat.position.y+keel)
    c.userData.anchor=[0,y+.354,.384]
  })
  // A paused camera move needs neither a ripple update nor a GPU upload.
  // The cutaway removes two leaves even when the playhead stays put.
  let lastTime,lastWall,lastUpper,lastLower
  w.motion.push(t=>{
    if(t===lastTime&&lastWall===nearWall.visible)return
    const relight=lastWall!==nearWall.visible||lastUpper!==upper.x||lastLower!==lower.x
    for(const update of surfaces)update(t,relight)
    lastTime=t
    lastWall=nearWall.visible
    lastUpper=upper.x
    lastLower=lower.x
  })
  return w
}
