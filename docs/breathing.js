import {onSeekLimit} from './lesson-slider.js'

// A slow illustrative cycle. Keep the lung apices and the lower muscle
// attachments fixed while the dome flattens and the lung bases descend.
export function expansion(phase){
 return (1-Math.cos(phase*2*Math.PI))/2
}
export function breathTransform(key,amount){
 // Transverse scale, vertical scale and vertical translation in model units.
 if(key==='lungs')return [1+.075*amount,1+.14*amount,-1.435*.14*amount]
 if(key==='diaphragm')return [1,1-.20*amount,1.064*.20*amount]
 return [1,1,0]
}
// Each intermediate size occurs twice. Dragging toward a larger size
// should show air entering, even if the pupil paused during exhalation.
export function phaseForExpansion(percent,previous){
 if(percent===0)return 0
 if(percent===100)return .5
 const current=expansionPercent(previous)
 if(current===percent)return previous
 const inhale=Math.acos(1-percent/50)/(2*Math.PI)
 return percent>current?inhale:1-inhale
}
// The same lung size occurs on both passes. Keep moving frames away
// from the two endpoints where the direction arrows disappear.
export function expansionPercent(phase){
 const value=Math.round(expansion(phase)*100)
 return phase===0||phase===.5?value:Math.max(1,Math.min(99,value))
}
// At either hold there is no direction to reverse. Start the comparison
// halfway through the stroke, where the airflow arrows are clearest.
function hasFlow(phase){
 return Math.abs(Math.sin(2*Math.PI*phase))>=.05
}
export function compareBreath(phase,exhaling){
 if(!hasFlow(phase))return exhaling ? .75 : .25
 return (phase>.5)===exhaling?phase:1-phase
}
// Describe the comparison pose, not the amount of air in the lungs.
// At either pause the buttons jump to the middle of the stroke.
export function comparisonLabel(phase){
 return hasFlow(phase)?'Compare at '+expansionPercent(phase)+'% expansion':'Compare halfway'
}
export function breathPosition(phase,branches,guided=true,once=false,elapsed=0){
 const percent=expansionPercent(phase)
 // The first and last poses have the same size. Only the last one
 // should offer Replay when the reader opens a single-breath link.
 const out=phase>.5||(once&&elapsed===breathEnd)
 return {percent,suffix:(out?'-out':'-in')+(branches?'-airways':'')+(guided?'':'-plain')+(once?'-once':'')}
}
// Hold both turning points in the teaching animation so the caption
// stays readable and airflow stops before reversing direction.
const travel=3000,hold=3000,halfCycle=travel+hold
// Stop as soon as the lungs return to rest, before the final hold.
export const breathEnd=halfCycle+travel
export function advanceBreath(elapsed,delta,once){
 const next=elapsed+Math.min(180,delta)
 return once?Math.min(next,breathEnd):next
}
export function phaseAt(ms){
 const t=ms%(2*halfCycle)
 if(t<travel)return t/(2*travel)
 if(t<halfCycle)return .5
 if(t<breathEnd)return .5+(t-halfCycle)/(2*travel)
 return 0
}
// At rest the model looks identical before and after a single breath.
// Back from inhalation returns to the start. Forward from exhalation
// reaches the completed breath and offers Replay.
export function timeAt(phase,{once=false,starting=false}={}){
 if(phase===0&&once&&!starting)return breathEnd
 return phase*(2*travel)+(phase>=.5?hold:0)
}
export function breathStage(phase){
 return phase===0?4:phase<.5?1:phase===.5?2:3
}
export function nextStep(phase){
 return ((breathStage(phase)+1)%4)/4
}
export function previousStep(phase,{starting=false}={}){
 // Rest also represents the end of a breath. Only the initial pose
 // of a single breath has no earlier step.
 if(starting)return null
 return (breathStage(phase)-1)/4
}
export const breathingParts=['lungs','diaphragm','trachea','bronchi']

// Build fresh teaching styles so switching views never changes a still article.
export function breathingScene(sceneParts,branches){
 const items=breathingParts.flatMap(key=>sceneParts('organs',key))
 for(const d of items){
   d.surfaceKey='breathing'
   if(d.key==='diaphragm')d.style[1]='49c7c8'
   if(branches&&d.key==='bronchi')d.style[1]='ffd8a0'
   if(branches&&d.key==='lungs'){
     d.cutaway=true
     d.style=[1,d.style[1],.135,1]
   }
 }
 // Draw the solid airways before the translucent lung surfaces.
 if(branches)items.sort((a,b)=>a.style[3]-b.style[3])
 return items
}

export function breathingControls(article,icon,initialBranches,change){
 let showBranches=initialBranches
 const box=document.createElement('div')
 box.className='breathing'
 box.innerHTML='<div><button data-lesson-play class="breath-play"></button>'+
   '<button class="breath-once" title="Watch one inhale and exhale">One breath</button>'+
   '<button hidden class="breath-back" data-lesson-back aria-label="Previous breathing step">'+icon('ChevronLeft')+'</button><span hidden></span>'+
   '<button class="breath-step" data-lesson-step aria-label="Next breathing step">'+icon('Step')+'Step</button></div>'+
   '<div hidden><input type="range" min="0" max="100" list="breathSizes" aria-label="Lung expansion">'+
   '<datalist id="breathSizes"><option value="0"></option><option value="50"></option><option value="100"></option></datalist>'+
   '<button class="breath-guides" aria-pressed="true" aria-label="Show breathing guides">Guides</button>'+
   '<button class="breath-end" aria-label="End breathing demonstration" title="End demonstration">'+icon('X')+'</button></div><span></span>'
 article.querySelector('.latin').after(box)
 const [play,single,back,step,guides,end]=box.querySelectorAll('button')
 const count=back.nextElementSibling,caption=box.lastElementChild,bar=box.querySelector('input')
 // Opposite phases have the same lung geometry but reverse both guides.
 const compare=document.createElement('div')
 compare.className='breath-compare'
 compare.setAttribute('role','group')
 compare.setAttribute('aria-label','Compare airflow at the same lung size')
 compare.innerHTML='<small></small><small aria-hidden="true"></small><button>Inhale</button><button>Exhale</button>'
 box.append(compare)
 const [inhale,exhale]=compare.querySelectorAll('button')
 inhale.onclick=()=>seek(compareBreath(phase,false))
 exhale.onclick=()=>seek(compareBreath(phase,true))
 let comparison
 let phase=0,elapsed=0,once=false,playing=false,active=false,previous
 // The focused slider already includes the full caption in aria-valuetext.
 // Keep the caption available for Step and the two comparison buttons.
 function syncCaption(){
   const live=playing||document.activeElement===bar?'off':'polite'
   if(caption.getAttribute('aria-live')!==live)caption.setAttribute('aria-live',live)
 }
 bar.onfocus=bar.onblur=syncCaption
 function update(reframe){
   // Only entering or leaving the lesson changes which controls belong
   // on screen. A slider drag can send many inputs in the same pose.
   if(reframe){
     single.hidden=active
     back.hidden=count.hidden=bar.parentElement.hidden=caption.hidden=compare.hidden=!active
   }
   const label=!active?'Play loop':playing?'Pause':once&&elapsed===breathEnd?'Replay':'Resume'
   if(play.textContent!==label)play.innerHTML=icon(playing?'Pause':'Play')+label
   syncCaption()
   previous=undefined
   paint()
 }
 function paint(){
   const percent=expansionPercent(phase)
   const direction=hasFlow(phase)?(phase<.5?'in':'out'):''
   const hint=comparisonLabel(phase)
   if(compare.firstElementChild.textContent!==hint){
     compare.firstElementChild.textContent=hint
     compare.children[1].textContent=direction?'At '+percent+'%':'Halfway'
   }
   if(comparison!==direction){
     comparison=direction
     inhale.setAttribute('aria-pressed',String(direction==='in'))
     exhale.setAttribute('aria-pressed',String(direction==='out'))
   }
   if(bar.valueAsNumber!==percent)bar.valueAsNumber=percent
   const starting=once&&elapsed===0
   if(back.ariaDisabled!==String(starting))back.ariaDisabled=String(starting)
   const stage=starting?1:breathStage(phase)
   const position=stage+'/4'
   if(count.textContent!==position)count.textContent=position
   const text=starting?'Ready to inhale. Watch the diaphragm move down.':
     once&&elapsed===breathEnd?'One breath complete. Some air stays in the lungs.':
     phase===0?'Airflow stops. Some air remains in the lungs.':
     phase===.5?'Full inhale. Airflow stops with the diaphragm low.':
     showBranches?(phase<.5?'Inhale. Air flows through the bronchi into both lungs.':'Exhale. Air from both lungs returns to the windpipe.'):
     phase<.5?'As the diaphragm drops, the lungs expand and draw air in.':
     'As the diaphragm rises, the lungs recoil and air flows out.'
   const value=percent+'% expansion, step '+stage+' of 4. '+text
   if(bar.getAttribute('aria-valuetext')!==value)bar.setAttribute('aria-valuetext',value)
   if(caption.textContent!==text)caption.innerHTML=text.replace('diaphragm','<strong>diaphragm</strong>')
 }
 function setActive(on){
   const reframe=on!==active
   active=on
   update(reframe)
   change(reframe)
   // The lung comparison controls disappear when breathing starts.
   // Keep the full lesson below the sticky toolbar on short phones,
   // then bring the selected lung view back when the lesson ends.
   if(reframe&&article.querySelector('.lung-lobes')){
     article.scrollTop=0
     if(on&&box.getBoundingClientRect().bottom>article.getBoundingClientRect().bottom){
       const toolbar=article.querySelector('.article-controls')
       article.scrollTop=box.getBoundingClientRect().top-toolbar.getBoundingClientRect().bottom-2
     }
   }
 }
 function playOnce(paused=false){
   phase=paused ? .25 : 0
   elapsed=timeAt(phase)
   once=true
   playing=!paused
   setActive(true)
   if(document.activeElement!==bar)play.focus({preventScroll:true})
 }
 single.onclick=()=>playOnce()
 play.onclick=()=>{
   if(once&&elapsed===breathEnd)return playOnce()
   playing=!playing
   setActive(true)
 }
 // Preserve the clock on pause. Many elapsed times map to the
 // same pose during a hold, so rebuilding time on resume skips it.
 function seek(next,{on=true,starting=false}={}){
   if(!on)once=false
   phase=next
   elapsed=timeAt(next,{once,starting})
   playing=false
   setActive(on)
 }
 function pause(){
   if(!playing)return
   playing=false
   setActive(true)
 }
 bar.onpointerdown=pause
 onSeekLimit(bar,bar.onpointerdown)
 bar.oninput=()=>seek(phaseForExpansion(bar.valueAsNumber,phase))
 back.onclick=()=>{
   const previousPhase=previousStep(phase,{starting:once&&elapsed===0})
   if(previousPhase!==null)seek(previousPhase,{starting:true})
 }
 step.onclick=()=>seek(active?nextStep(phase):.25)
 guides.onclick=()=>{
   guides.setAttribute('aria-pressed',String(guides.getAttribute('aria-pressed')!=='true'))
   change(false)
 }
 end.onclick=()=>{
   showBranches=initialBranches
   guides.setAttribute('aria-pressed','true')
   seek(0,{on:false})
   const heart=article.querySelector('[data-detail="withHeart"][aria-pressed="true"]')
   const clipped=play.getBoundingClientRect().bottom>article.getBoundingClientRect().bottom
   const target=heart&&clipped?heart:play
   target.focus()
 }
 update(true)
 return {
   pause,start:playOnce,zoomOrigin:airwayZoomOrigin,
   get position(){return breathPosition(phase,showBranches,this.guided,once,elapsed)},
   restore({percent,exhaling,branches,guided=true,once:singleBreath=false}){
     once=singleBreath
     guides.setAttribute('aria-pressed',String(guided))
     showBranches=branches
     seek(phaseForExpansion(percent,exhaling ? .5 : 0),{starting:!exhaling})
   },
   get branches(){return showBranches},
   toggleBranches(){
     showBranches=!showBranches
     paint()
   },
   get guided(){return guides.getAttribute('aria-pressed')==='true'},
   get active(){return active},
   get playing(){return playing},
   get phase(){return phase},
   tick(time,running){
     if(!running||!playing){previous=undefined;return}
     if(previous!==undefined)elapsed=advanceBreath(elapsed,time-previous,once)
     if(once&&elapsed===breathEnd){
       phase=0
       pause()
       return
     }
     previous=time
     const next=phaseAt(elapsed)
     if(next===phase)return
     phase=next
     paint()
   }
 }
}

// Windpipe centreline sampled from the mesh, from the opening to just
// above the split. The arrow shows direction, not the speed of a particle.
export const airway=[[0,1.473,.002],[0,1.386,-.012]]
// Zoom around a fixed landmark so reversing airflow or pausing the
// animation never changes the zoom target. The lower end of the windpipe
// keeps the split and both main branches in view together.
const windpipeMiddle=airway[0].map((v,i)=>(v+airway[1][i])/2)
function domePoint(amount){
 const [,scale,offset]=breathTransform('diaphragm',amount)
 return [-.005,1.257*scale+offset,.080]
}
// Keep both ends of the diaphragm's travel in view at high magnification.
const zoomTargets=new Map([
 ['trachea',windpipeMiddle],['bronchi',airway[1]],['diaphragm',domePoint(.5)]
])
export function airwayZoomOrigin(key,project,w,h){
 const target=zoomTargets.get(key)
 if(!target)return []
 const [x,y]=project(target)
 return x>=0&&x<=w&&y>=0&&y<=h?[x,y]:[]
}

// At high zoom, animate along the visible part of the airway. Keep
// half an arrow's width clear of the header and the rotation controls.
export function airflow(phase,[x,y],[endX,endY],minLength=20,bottom=Infinity,start=.18){
 if(Number.isFinite(bottom)){
   const low=14,high=bottom-14
   if(high<=low||Math.max(y,endY)<low||Math.min(y,endY)>high)return null
   if(endY!==y){
     const slope=(endX-x)/(endY-y)
     const clip=v=>Math.max(low,Math.min(high,v))
     x+=(clip(y)-y)*slope
     endX+=(clip(endY)-endY)*slope
     y=clip(y)
     endY=clip(endY)
   }
 }
 const dx=endX-x,dy=endY-y,length=Math.hypot(dx,dy)
 const flow=Math.sin(2*Math.PI*phase)
 if(length<minLength||!hasFlow(phase))return null
 const t=start+(.82-start)*expansion(phase)
 return {
   x:x+t*dx,y:y+t*dy,
   angle:Math.atan2(dy,dx)+(flow<0?Math.PI:0),
   opacity:Math.min(1,Math.abs(flow)*3),
   size:Math.max(12,Math.min(28,length*.55))
 }
}

// Centres of the main bronchi before the smaller branches fan out.
export const bronchialTree=[[0,1.365,-.017],[-.036,1.323,-.025],[.053,1.327,-.028]]
export function branchFlow(phase,[fork,right,left],bottom){
 // On small screens, start farther along each bronchus so the arrows
 // stay distinct near the fork. At close range use the full travel.
 const spread=Math.hypot(left[0]-right[0],left[1]-right[1])
 const start=Math.max(.18,Math.min(.46,32/spread))
 const arrows=[right,left].map(end=>airflow(phase,fork,end,13,bottom,start))
 const [a,b]=arrows
 // When viewed side-on the arrows can coincide or point across each other.
 if(!a||!b)return [null,null]
 const separation=Math.hypot(a.x-b.x,a.y-b.y)/(a.size+b.size)
 if(separation<=.42)return [null,null]
 for(const arrow of arrows)arrow.opacity*=Math.min(1,(separation-.42)/.15)
 return arrows
}

// Track a point on the front of the dome with the same stretch as the
// mesh. Keep its starting height in view while the muscle moves.
export function domeGuide(phase,project,width,height,split=false,left=0){
 const [x,y]=project(domePoint(expansion(phase)))
 const [,rest]=project(domePoint(0))
 // In split view the zoom buttons occupy the left margin.
 // Wider phones can still have too little space between the dome and
 // the zoom buttons. Put the caption on the free side of the viewer.
 const right=split||(left>0&&x>=left+8&&x-left<104+30&&width-x>=87+30)
 let edge=right?Math.min(width-87,project([.16,1.257,.080])[0]):
   Math.max(left+104,project([-.16,1.257,.080])[0])
 // On narrow phones retain the moving dot and the resting line even
 // when the text would cover the lungs. Keep the arrow off the toolbar.
 const compact=split&&width<250&&edge-x<30
 if(compact){
   if(x<54||y>height-72)return null
   edge=Math.min(width-23,x+54)
 }
 if((right?edge-x:x-edge)<30||x<8||x>width-8||rest<55||y>height-54)return null
 // Lift the reference label when the two lines approach each other.
 // Leave the windpipe caption clear on shallow landscape views.
 const lift=Math.max(0,21-(y-rest))
 const wind=flowGuide(phase,project,width,height,split,left)
 const restLabel=!compact&&y-rest>=4&&rest-lift>=55&&(!wind||rest-lift-wind.y>=22)
 return {x,y,rest,edge,lift,restLabel,compact,direction:phase===0||phase===.5?'':phase<.5?'↓':'↑'}
}
function diaphragmMarker(space){
 const guide=document.createElement('div')
 guide.className='dome-guide'
 guide.setAttribute('aria-hidden','true')
 guide.innerHTML='<span>Diaphragm <b></b></span><i><span>At rest</span></i>'
 const direction=guide.querySelector('b'),reference=guide.querySelector('i span')
 space.append(guide)
 return function draw(point){
   guide.hidden=!point
   if(!point)return
   const {x,y,rest,edge}=point
   guide.classList.toggle('right',edge>x)
   guide.classList.toggle('compact',point.compact)
   guide.style.transform='translate('+Math.min(edge,x)+'px,'+y+'px)'
   guide.style.width=Math.abs(x-edge)+'px'
   guide.lastElementChild.style.top=(rest-y-2)+'px'
   guide.lastElementChild.hidden=y-rest<4
   reference.hidden=!point.restLabel
   reference.style.transform='translateY('+(-point.lift)+'px)'
   if(direction.textContent!==point.direction)direction.textContent=point.direction
 }
}

// Hold the caption beside the windpipe while the arrows move. At both
// turning points lung size is momentarily steady and airflow stops.
export function flowGuide(phase,project,width,height,split=false,left=0,homeRight=width){
 const [top,bottom]=airway.map(project)
 const y=Math.max(split?50:height<210?60:66,(top[1]+bottom[1])/2)
 // When zoom crops the top of the windpipe, keep the words below
 // Overview and angle the leader up to the visible tube above the fork.
 const lift=Math.max(0,y-bottom[1]+(split?0:4))
 const span=bottom[1]-top[1]
 const text=phase===0||phase===.5?'No airflow':phase<.5?'Air in':'Air out'
 // On short portrait screens the diaphragm caption is already
 // just below Overview. Use the gap to the right of the windpipe.
 const mid=(top[0]+bottom[0])/2
 if(!split&&(height<190||lift&&mid<155)&&span>=20&&top[1]>=10&&bottom[1]<=70){
   if(mid>homeRight+12&&mid+94<=width-52){
     return {left:mid+12,y:(top[1]+bottom[1])/2,width:16,text,lift:0,right:true}
   }
 }
 if(span<20||lift>26||split&&lift)return null
 const x=top[0]+(bottom[0]-top[0])*(y-lift-top[1])/span
 const edge=split?Math.min(width-75,project([.16,1.43,0])[0]):
   Math.max(left+104,project([-.16,1.43,0])[0])
 const gap=split?edge-x:x-edge
 if((split?x<55:x>width-55)||y>height-66||lift&&x<155)return null
 // On a narrow split screen the tube has no space for a side label.
 // Use the clear strip beside Overview while the windpipe is below it.
 if(gap<36){
   if(!split||top[1]<44||width-x<12||width-homeRight<52)return null
   const room=Math.min(72,width-homeRight-8)
   const start=Math.max(homeRight+4,Math.min(x-room/2,width-room-4))
   return {left:start,y:24,width:room,text,lift:0,above:true}
 }
 return {left:split?x+16:edge,y,width:gap-16,text,lift}
}

function windpipeMarker(space){
 const line=document.createElement('div')
 line.className='windpipe-guide'
 line.hidden=true
 line.setAttribute('aria-hidden','true')
 const label=document.createElement('span')
 line.append(label)
 space.append(line)
 return point=>{
   line.hidden=!point
   if(!point)return
   line.classList.toggle('above',!!point.above)
   line.classList.toggle('right',!!point.right)
   line.style.transform='translate('+point.left+'px,'+point.y+'px)'
   line.style.width=point.width+'px'
   line.style.setProperty('--slope',Math.atan2(-point.lift,point.width)+'rad')
   if(label.textContent!==point.text)label.textContent=point.text
 }
}

// Fade each arrow independently as a zoomed branch passes behind a control.
// Keep the arrow on the airway even when only one branch remains visible.
export function airflowOpacity({x,y,size,opacity},obstacles,width=Infinity){
 // A pan can clip just the arrowhead and leave a misleading white dash.
 // Fade at either side without moving the arrow off the bronchus.
 let clearance=Math.min(x,width-x)
 for(const [l,t,r,b] of obstacles){
   clearance=Math.min(clearance,Math.hypot(Math.max(l-x,0,x-r),Math.max(t-y,0,y-b)))
 }
 return opacity*Math.max(0,Math.min(1,(clearance-size/2)/6))
}

export function airflowMarker(space){
 const split=matchMedia('(max-width:760px) and (orientation:landscape) and (max-height:510px)')
 const markers=[arrow(space),arrow(space),arrow(space)]
 const dome=diaphragmMarker(space),windpipe=windpipeMarker(space)
 let obstacles=[]
 function draw(phase,showBranches,project,front,width,height,bottom,left){
   windpipe(project&&front?flowGuide(phase,project,width,height,split.matches,left,obstacles[0]?.[2]):null)
   dome(project&&front?domeGuide(phase,project,width,height,split.matches,left):null)
   markers[0](project?airflow(phase,...airway.map(project),20,bottom):null,obstacles,width)
   const pair=showBranches&&project?branchFlow(phase,bronchialTree.map(project),bottom):[null,null]
   markers[1](pair[0],obstacles,width)
   markers[2](pair[1],obstacles,width)
 }
 draw.resize=()=>{
   const bounds=space.getBoundingClientRect()
   obstacles=['#home','.tools'].map(selector=>{
     const box=document.querySelector(selector).getBoundingClientRect()
     return [box.left-bounds.left,box.top-bounds.top,box.right-bounds.left,box.bottom-bounds.top]
   })
 }
 return draw
}
function arrow(space){
 const marker=document.createElement('div')
 marker.className='airflow'
 marker.setAttribute('aria-hidden','true')
 marker.hidden=true
 // Keep the arrowhead distinct where it crosses the pale airway wall.
 const arrowPath='M3 12H21M14 5L21 12L14 19'
 marker.innerHTML=`<svg viewBox="0 0 24 24"><path d="${arrowPath}" stroke="#07121f" stroke-width="5.5"/><path d="${arrowPath}"/></svg>`
 space.append(marker)
 return function drawArrow(point,obstacles,width){
   marker.hidden=!point
   if(!point)return
   const {x,y,angle,size}=point
   marker.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate('+angle+'rad) scale('+size/24+')'
   marker.style.opacity=airflowOpacity(point,obstacles,width)
 }
}
