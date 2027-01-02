import {onSeekLimit} from './lesson-slider.js'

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
function beatMotion(out){return out?'Squeezing':'Filling'}
export function beatAction(phase){
  if(phase===0||phase===1)return 'Filled'
  if(phase===squeezed)return 'Squeezed'
  return beatMotion(phase<squeezed)
}
// During slow playback describe the movement ahead, without flashing a
// one-frame stop label. Pausing names the exact pose shown in the lungs.
export function lungBeatCaption(phase,rate){
  if(phase===null||rate===1)return null
  const out=rate?phase%1<squeezed:beatFrame(phase).out
  const action=rate?beatMotion(out):beatAction(phase)
  if(action==='Squeezed')return {action,note:'The heart is smaller. Both ventricles just pushed blood out.'}
  if(action==='Filled')return {action,note:'The heart is larger. Both ventricles have filled with blood.'}
  return {action,note:flowNote('',out,false)}
}
// The heart and lung articles share the same two stops and percentage scale.
export const beatSliderMarkup=
    '<input type="range" min="0" max="100" step="1" value="0" aria-label="One heartbeat" list="beatStops">'+
    '<datalist id="beatStops"><option value="0"></option><option value="'+beatPercent(squeezed)+'"></option><option value="100"></option></datalist>'

export function syncBeatSlider(slider,phase,action=beatAction(phase)){
  const percent=beatPercent(phase)
  const description=action+', '+percent+'% of one beat'
  if(slider.valueAsNumber!==percent)slider.valueAsNumber=percent
  if(slider.getAttribute('aria-valuetext')!==description)slider.setAttribute('aria-valuetext',description)
  return action
}

// A paused frame can come from a shared link, a step or a manual seek.
// Preserve its exact position. A finished cycle can be replayed from zero.
export function singleBeatStart(phase,rate){
  return rate===0&&phase>0&&phase<1?phase:0
}
export function updateSingleBeat(button,phase,rate){
  const resume=singleBeatStart(phase,rate)>0
  const action=resume?'Finish beat':'One beat'
  if(button.textContent===action&&button.ariaLabel===action+' in slow motion')return
  button.textContent=action
  button.ariaLabel=action+' in slow motion'
  button.title=resume?'Continue from this position and stop when filled':'Watch one slow heartbeat and stop'
}
// The two filled endpoints show the same pose. Wrap past the duplicate
// so each tap moves to a visibly different stage in either direction.
export function previousBeatStop(phase){
  return phase>0&&phase<=squeezed?0:squeezed
}
export function nextBeatStop(phase){
  return phase<squeezed||phase===1?squeezed:1
}
export function advanceBeat(phase,ms,slow,once,rate=1){
  // Limit elapsed time before scaling so even a delayed frame respects ¼×.
  const next=phase+Math.max(0,Math.min(160,ms))*rate/(slow?slowBeatMs:850)
  return once?Math.min(1,next):next%1
}
export function beatFrame(phase,playing=false){
  // A stop ends one movement and starts the next in the same pose.
  // On resume, start the dot and caption on the outgoing movement.
  if(playing){
    if(phase===0||phase===1)return flowFrame(true,0)
    if(phase===squeezed)return flowFrame(false,0)
  }
  const out=phase>0&&phase<=squeezed
  const t=out?phase/squeezed:(phase===0?1:(phase-squeezed)/(1-squeezed))
  const travel=(1-Math.cos(Math.PI*t))/2
  return flowFrame(out,travel)
}
function flowFrame(out,travel){
  return {out,travel,pulse:-.057*(out?travel:1-travel)}
}

// In a teaching beat, point out one example vessel per phase. Keep the
// ordinary model clear and avoid switching labels at full speed. A route
// chosen by the reader stays pinned through both phases.
export function beatGuide(selected,out,studying,fast){
  if(selected)return selected
  if(!studying||fast)return ''
  return out?'Left':'Right'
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
  // In close-ups, trace the part of the vessel already traversed.
  // Rebuild the curve at the current contraction so a reverse seek
  // keeps the trail on the vessel. The quadratic ends along the arrow.
  let trail=null
  if(active&&!fast&&t>.3&&length>48){
    const start=centre.map((_,i)=>c ? .49*a[i]+.42*b[i]+.09*c[i]:.7*a[i]+.3*b[i])
    const control=c?centre.map((v,i)=>v-(t-.3)*tangent[i]):null
    const distance=Math.hypot(centre[0]-start[0],centre[1]-start[1])
    if(distance>14)trail={start,control,opacity:Math.min(1,(distance-14)/12)}
  }
  return {centre,trail,angle:Math.atan2(tangent[1],tangent[0]),size:Math.min(32,length*.57),
    opacity:(fast||active?1:.32)*Math.min(1,(rot[8]-.78)*10)}
}

// Zoom around the middle of the visible vessel. A fixed half-contraction
// keeps a zoom in and back out reversible even while the arrow is moving.
export function vesselZoomOrigin(side,project,rot,w,h){
  const point=vesselArrow(side,flowFrame(true,.5),true,project,rot)
  if(!point)return []
  const [x,y]=point.centre
  return x>=0&&x<=w&&y>=0&&y<=h?[x,y]:[]
}

// When Step changes the example vessel, compensate for magnification
// so zooming back out restores the original view of the heart.
export function vesselStepPan(from,to,project,rot,zoom,origin,offset=[0,0]){
  if(zoom<=1||from===to)return [0,0]
  // A first step after zooming the whole heart starts at its centre.
  const a=from?vesselArrow(from,flowFrame(true,.5),true,project,rot)?.centre:origin
  const b=vesselArrow(to,flowFrame(true,.5),true,project,rot)
  if(!a||!b)return [0,0]
  // Playback can stop on a different vessel after the reader has panned.
  // Remove the remaining offset at 1× when starting from the whole view.
  return a.map((v,i)=>(v-b.centre[i])*(1-1/zoom)-(from?0:offset[i]/zoom))
}

// Keep the text still while the arrow travels. Leave room for the camera
// controls and hide the caption when zooming pushes the vessel out of view.
export function vesselLabel(side,[x,y],[cx,cy],{w,h,scale,mobile,split,toolEdge=0}){
  const right=side==='Right'
  const ty=Math.max(right?78:56,cy)
  // Landscape phones put the zoom controls on the left. Route the
  // vein label above the model, clear of both the controls and Overview.
  if(split&&w<250){
    if(w<165||x<54||x>w-16||y<56||y>h-60)return null
    return {tx:w-(right?12:60),ty:21,compact:true}
  }
  if(split&&right){
    if(x<54||x>w-112||y<50||y>h-60)return null
    return {tx:w-12,ty:21,above:true}
  }
  const gutter=mobile?10:Math.max(72,toolEdge+6)
  const tx=right?Math.max(gutter+72,cx-.085*scale):
    Math.min(w-(mobile&&!split&&ty<136?105:60),cx+.085*scale)
  if(x<12||x>w-12||y<12||y>h-12||ty>h-76)return null
  if(right?tx>x-25:tx<x+25)return null
  return {tx,ty}
}

// Keep a close-up if the label and arrow fit throughout the beat.
// Test both ends of the arrow's travel and its inactive position.
export function vesselInView(side,project,rot,viewport){
  if(rot[8]<.88)return false
  const anchor=project([.024,1.365,.03])
  for(const out of [true,false])for(const travel of [0,1]){
    const point=vesselArrow(side,flowFrame(out,travel),false,project,rot)
    if(!point||!vesselLabel(side,point.centre,anchor,viewport))return false
  }
  return true
}

export function heartbeat(article,icon,quiet,redraw,viewer,locate){
  const marker=document.createElement('div')
  marker.className='beat-arrow'
  marker.hidden=true
  marker.setAttribute('aria-hidden','true')
  // A crisp rim keeps the white tip visible over bright vessel highlights.
  const arrowPath='M3 12H21M14 5L21 12L14 19'
  marker.innerHTML=`<svg viewBox="0 0 24 24"><path d="${arrowPath}" stroke="#07121f" stroke-width="5.5"/><path d="${arrowPath}"/></svg>`
  const label=document.createElementNS('http://www.w3.org/2000/svg','svg')
  label.classList.add('beat-label')
  label.setAttribute('aria-hidden','true')
  label.setAttribute('display','none')
  label.innerHTML='<path fill="none" stroke="currentColor" stroke-width="1.5"/>'+
    '<text fill="currentColor" text-anchor="end">Superior<tspan x="0" dy="16">vena cava</tspan></text>'+
    '<text fill="currentColor" dy="5">Aorta</text>'
  const [leader,vein,artery]=label.children
  const trace=document.createElementNS(label.namespaceURI,'path')
  trace.setAttribute('fill','none')
  trace.setAttribute('stroke','currentColor')
  trace.setAttribute('stroke-linecap','round')
  trace.setAttribute('stroke-width','3')
  label.prepend(trace)
  viewer.append(label,marker)
  const panel=document.createElement('section')
  panel.className='heartbeat'
  panel.setAttribute('aria-label','Follow one heartbeat')
  const arrow='<i aria-hidden="true"><b></b></i>'
  function route(start,side,end){
    const vessel=side==='Right'?'superior vena cava':'aorta'
    const label=[start,side.toLowerCase()+' heart',end.toLowerCase()].join(' to ')+'. Show the '+vessel+'.'
    return '<button class="beat-route" data-side="'+side+'" aria-pressed="false" aria-label="'+label+'"><span>'+start+'</span>'+arrow+'<strong>'+side+' heart</strong>'+arrow+'<span>'+end+'</span></button>'
  }
  panel.innerHTML='<div class="beat-controls"><button data-lesson-play class="beat-play"></button><button class="beat-speed" aria-pressed="false" aria-label="Slow motion">Slow</button><button data-lesson-back aria-label="Previous heartbeat step">Back</button><button class="beat-step" data-lesson-step aria-label="Next heartbeat step">'+icon('Step')+'Step</button><button class="beat-once"></button></div>'+
    route('Body','Right','Lungs')+route('Lungs','Left','Body')+'<div class="beat-note" aria-live="off"></div>'+
    '<div class="beat-scrub" hidden><span aria-hidden="true"></span>'+
    beatSliderMarkup+'</div>'
  article.querySelector('.latin').after(panel)
  const [play,speed,back,step,single]=panel.querySelectorAll('button')
  const note=panel.querySelector('.beat-note')
  const scrub=panel.lastElementChild,slider=scrub.querySelector('input')
  let phase=0,playing=!quiet,slow=false,once=false,previous,selected=''
  let studying=false
  const routes=panel.querySelectorAll('.beat-route')
  function markStudy(){studying=true}
  panel.addEventListener('click',markStudy)
  slider.addEventListener('input',markStudy)
  let revealNote=false
  for(const route of routes)route.onclick=()=>{
    const out=beatFrame(phase).out
    const from=beatGuide(selected,out,studying&&!playing,false)
    selected=selected===route.dataset.side?'':route.dataset.side
    const to=beatGuide(selected,out,!playing,false)
    if(selected)locate(to,from,true)
    else if(to&&to!==from)locate(to,from)
    for(const button of routes)button.setAttribute('aria-pressed',String(button.dataset.side===selected))
    revealNote=!!selected
    redraw()
  }
  function describe(side,out,fast){
    const text=once&&phase===1&&!selected
      ?'One beat complete. Both ventricles have filled again.'
      :flowNote(side,out,fast)
    if(note.textContent!==text)note.textContent=text
    // Measure the new caption after it wraps. Reveal it only on a
    // deliberate path selection, never on each phase of a beat.
    if(revealNote){
      revealNote=false
      note.scrollIntoView({block:'nearest'})
    }
  }
  // The article can be read and stepped before the model is ready.
  function syncPanel({out,travel}){
    if(!scrub.hidden){
      const action=syncBeatSlider(slider,phase,playing?beatMotion(out):beatAction(phase))
      if(scrub.firstElementChild.textContent!==action)scrub.firstElementChild.textContent=action
    }
    const fast=playing&&!slow
    const side=beatGuide(selected,out,studying,fast)
    // Keep the words steady at full speed. During study, emphasize
    // where each side receives blood from or sends it to.
    panel.classList.toggle('beat-study',studying&&!fast)
    panel.classList.toggle('pumping',out)
    panel.style.setProperty('--travel',travel)
    describe(side,out,fast)
    return side
  }
  function update(){
    previous=undefined
    updateSingleBeat(single,phase,playing?1:0)
    single.classList.toggle('active',once&&phase<1)
    // Seeking moves the model on every input. Keep the buttons and
    // live region stable until a playback state actually changes.
    const hide=playing&&!slow,live=playing&&slow?'off':'polite'
    if(scrub.hidden!==hide)scrub.hidden=hide
    if(note.getAttribute('aria-live')!==live)note.setAttribute('aria-live',live)
    const action=playing?'Pause':once&&phase===1?'Loop':'Play'
    if(play.textContent!==action)play.innerHTML=icon(playing?'Pause':'Play')+action
    if(speed.getAttribute('aria-pressed')!==String(slow))speed.setAttribute('aria-pressed',String(slow))
    redraw()
  }
  function start(paused,from=0){
    studying=true
    phase=from
    slow=once=true
    playing=!paused
    update()
    play.focus({preventScroll:true})
  }
  single.onclick=()=>start(false,singleBeatStart(phase,playing?1:0))
  play.onclick=()=>{
    if(phase===1)once=false
    if(playing)return seek(phase)
    playing=true
    update()
  }
  speed.onclick=()=>{slow=!slow;update()}
  // Seeking pauses the current lesson. Only playing past its end
  // switches a single beat to a loop.
  function seek(next){
    if(!selected){
      const from=beatGuide('',beatFrame(phase).out,studying&&!playing,false)
      const to=beatGuide('',beatFrame(next).out,true,false)
      if(from!==to)locate(to,from)
    }
    playing=false
    phase=next
    update()
  }
  back.onclick=()=>seek(previousBeatStop(phase))
  step.onclick=()=>seek(nextBeatStop(phase))
  function pause(){
    if(!playing)return
    // Pointer down precedes the slider input. Align the current vessel
    // before a drag can cross into the other half of the beat.
    if(studying&&!panel.hidden)return seek(phase)
    playing=false
    update()
  }
  slider.onpointerdown=pause
  onSeekLimit(slider,slider.onpointerdown)
  slider.oninput=()=>seek(slider.valueAsNumber/100)
  update()
  return {
    pause,start,stepPan:vesselStepPan,
    zoomOrigin(project,rot,w,h){
      // A paused step has a stable guide even without a pinned route.
      // During playback only a pinned vessel stays the same across phases.
      const side=beatGuide(selected,beatFrame(phase).out,studying&&!playing,false)
      return vesselZoomOrigin(side,project,rot,w,h)
    },
    get position(){
      if(!studying)return null
      return {percent:beatPercent(phase),suffix:'-beat'+(selected?'-'+selected.toLowerCase():'')+(once?'-once':'')+(slow?'':'-normal')}
    },
    restore({percent,side,once:singleBeat=false,slow:slowMotion=true}){
      once=singleBeat
      studying=true
      slow=slowMotion
      playing=false
      phase=percent/100
      selected=side
      for(const button of routes)button.setAttribute('aria-pressed',String(button.dataset.side===selected))
      update()
    },
    preview(){syncPanel(beatFrame(phase,playing))},
    get playing(){return playing},
    remove(){marker.remove();label.remove()},
    setContext(inBody){panel.hidden=inBody;marker.hidden=true;label.setAttribute('display','none');previous=undefined},
    tick(time,running,project,rot,viewport){
      if(running&&previous!==undefined){
        phase=advanceBeat(phase,time-previous,slow,once)
        // Finish on the same vessel as Step, even if playback started
        // with the aorta filling the entire view.
        if(once&&phase===1)seek(phase)
      }
      previous=running&&playing?time:undefined
      const frame=beatFrame(phase,playing)
      const side=syncPanel(frame)
      const fast=playing&&!slow
      const point=vesselArrow(side,frame,fast,project,rot)
      const tag=point&&vesselLabel(side,point.centre,project([.024,1.365,.03]),viewport)
      marker.hidden=!point||(!selected&&!tag)
      label.setAttribute('display',tag?'inline':'none')
      if(tag){
        const {tx,ty}=tag,[x,y]=point.centre
        const right=side==='Right',sign=right?-1:1
        label.style.color=right?'#92efff':'#ffb4a4'
        label.style.opacity=Math.min(1,(rot[8]-.78)*10)
        vein.setAttribute('display',right?'inline':'none')
        artery.setAttribute('display',right?'none':'inline')
        const text=right?vein:artery
        text.setAttribute('transform',`translate(${tx} ${ty})`)
        const path=tag.compact
          ?`M${tx+(right?-38:20)} ${right?42:32}L${x} ${y-point.size*.5}`
          :tag.above
          ?`M${tx-76} ${ty+4}L${Math.max(123,x+point.size)} 49L${x+point.size*.4} ${y-point.size*.4}`
          :`M${tx-sign*5} ${ty}L${x+sign*point.size*.5} ${y}`
        leader.setAttribute('d',path)
        trace.setAttribute('display',point.trail?'inline':'none')
        if(point.trail){
          let {start,control,opacity}=point.trail
          // The straight vein can extend under Overview on narrow phones.
          // Trim the tail without moving the arrow or changing its slope.
          if(right&&viewport.mobile&&start[0]<128&&start[1]<54){
            const [u,v]=start
            if(y<=54)opacity=0
            else{
              start=[u+(x-u)*(54-v)/(y-v),54]
              opacity*=Math.min(1,(y-54)/20)
            }
          }
          trace.setAttribute('opacity',opacity)
          trace.setAttribute('d','M'+start+(control?'Q'+control+' ':'L')+point.centre)
        }
      }
      if(point){
        const {centre:[x,y],angle,size,opacity}=point
        marker.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) rotate(${angle}rad) scale(${size/24})`
        marker.style.opacity=opacity
      }
      return frame.pulse
    }
  }
}

// Allow for the arch and the wide back of the heart throughout a turn.
// In landscape the zoom rail is on the left. In portrait only the upper
// vessels can reach Overview, so keep the apex above Rotate.
export function heartPhoneFrame(w,cy,scale,[sx,sy,sz],bottom,homeRight,homeBottom,rail){
  const span=Math.max(sx,sz)+.008,height=sy+.008
  let cx=w/2
  if(rail){
    if(w<=rail+12||bottom<=homeBottom+12)return {cx,cy,scale}
    scale=Math.min(scale,(w-rail-12)/(span*1.06),(bottom-homeBottom-12)/height)
    cx=Math.max(cx,rail+6+span*scale*.53)
    cy=Math.max(cy,homeBottom+6+height*scale/2)
  }else{
    scale=Math.min(scale,(bottom-20)/height)
    cy=Math.min(cy,bottom-7-scale*height/2)
    const overlap=homeBottom+6-(cy-scale*height/2)
    if(overlap>0)cx+=Math.max(0,Math.min(24,overlap*2,homeRight+6+span*scale/2-cx))
  }
  return {cx,cy,scale}
}
