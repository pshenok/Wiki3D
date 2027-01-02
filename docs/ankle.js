import {sweepScale,bendDegrees,poseName,hingeScene,jointSurface,jointTarget,muscleLayer,restGuide,drawTrail,heel,tipArc,landscapePhone,landscapeLabel} from './hinge.js'

// Approximate the ankle as a hinge through the talus. This isolates
// up/down motion and holds the foot bones together for comparison.
// https://openstax.org/books/anatomy-and-physiology/pages/9-5-types-of-body-movements
export const ankle=[.075,.062,-.026]
export function tilt(t){
  if(t===0||t===.5||t===1)return 0
  const wave=Math.sin(2*Math.PI*t)
  return wave*(20-5*wave)*Math.PI/180
}
// https://openstax.org/books/anatomy-and-physiology/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs
export function ankleScene(parts,lowerLeg=[]){
  // Keep the knee in view so the calf has a visible upper attachment.
  const foot=hingeScene(parts.filter(d=>d.key==='feet').map(jointSurface),'shin',ankle,tilt,[.04,-.07,-.11],[.18,.12,.16])
  const bones=[...parts.filter(d=>d.key!=='feet'),...foot.items]
  const muscles=lowerLeg.filter(d=>['shin_muscles_l','calf_l'].includes(d.name)).map(part=>
    muscleLayer(part,ankle,tilt,{
      low:.055,span:.10,sign:part.key==='calf'?-1:1,
      min:[.03,-.07,-.11],max:[.18,.53,.16]
    }))
  return {
    bones,items:[...bones,...muscles.map(m=>m.item)],
    move(t){
      foot.move(t)
      for(const muscle of muscles)muscle.move(t)
    }
  }
}

// Reserve 22 px for the toe and heel arrows beyond the foot on
// either side. Shift only as far as needed to clear the zoom stack.
function ankleFrame(width,height,toolsRight){
  const normal=ankleMotion.scale(width,height,true)
  if(width<=toolsRight+44)return {scale:normal,shift:0}
  const scale=Math.min(normal,(width-toolsRight-44)/.24)
  const shift=Math.max(0,toolsRight+22+.12*scale-width/2)
  return {scale,shift}
}

export const ankleMotion={
  hasMuscles:true,
  pose:t=>poseName(tilt(t),'Toes up','Toes down'),
  measure:t=>bendDegrees(tilt(t)),
  landscapeFrame:ankleFrame,
  guide:ankleGuide,name:'ankle',label:'Tilt foot',mid:[.09,.183,.03],yaw:-1.53,
  scale:(w,h,mobile)=>Math.min(w/.42,mobile?Math.min(h*1.26,sweepScale(h,.234,11)):h*1.43),
  target:jointTarget(ankle),
  keywords:'dorsiflexion plantar flexion toes calf achilles tendon shin muscles',
  steps:[
    {from:0,at:0,plain:'Watch the toes while the shin stays still.',text:'In side view, gold marks where the toes start.'},
    {from:.12,at:.25,bones:'The toes tilt up toward the shin (dorsiflexion).',text:'Shin muscles lift the foot toward the leg (dorsiflexion).'},
    {from:.30,at:.50,text:'The foot returns. The lower leg stays still.'},
    {from:.51,at:.75,bones:'The heel rises and the toes point down (plantar flexion).',text:'The calf lifts the heel to point the foot down (plantar flexion).'},
    {from:.80,at:1,text:'The toes rise back to the starting position.'}
  ]
}


// Trace the heel from neutral to the pointed foot and back. The toes
// travel in the opposite direction around the same ankle pivot.
export function heelTrail(t,extra=0){
  const angle=tilt(t)
  return tipArc(ankle,heel,angle,angle-(t>.75?tilt(.75):0),extra)
}

// On narrow screens the ankle shifts toward the article to clear the
// zoom tools. Use the open side for the label and mark the far endpoint.
export function ankleLabel(x,y,side,scale,w,h){
  if(x<6||x>w-6)return null
  const gap=16+.02*scale
  // At close range the muscle can sit just below Overview. Keep the
  // label below the button while the line still ends on the muscle.
  const direct=landscapeLabel(x,x+side*gap,Math.max(66,y-5),side,32,w,h)
  if(direct)return {...direct,side}
  const other=landscapeLabel(x,x-side*(gap+.105*scale),Math.max(66,y-16),-side,32,w,h)
  if(!other||other.ty<60)return null
  // The space above the zoom stack can fit a longer line across the calf.
  if(side>0&&other.ty<=h*.52-68)other.tx=Math.max(40,x-gap-.105*scale)
  if(Math.abs(other.tx-x)<.105*scale+10)return null
  return {...other,side:-side}
}

const toes=[.117,.013,.135]
// Keep the toe and heel arrows on opposite sides of the ankle even
// when the natural end of either arc leaves the phone viewport.
const sweepCache=[]
export function ankleSweep(points,project,scale,frame,isHeel=false){
  const {w,h,compactLandscape,rot,mobile}=frame
  if(!mobile||Math.abs(rot[6])<.8||scale<=ankleMotion.scale(w,h,true))return null
  const [x,y]=project(ankle)
  const left=compactLandscape?53:10,right=w-10,bottom=h-62
  if(x<left||x>right||y<56||y>bottom)return null
  const index=Number(isHeel)
  if(sweepCache[index]?.scale!==scale){
    const first=isHeel?0:tilt(.25)
    const arc=tipArc(ankle,isHeel?heel:toes,first,first-tilt(.75),(isHeel?14:15)/scale)
    sweepCache[index]={scale,arc}
  }
  let fit=1
  for(const p of sweepCache[index].arc){
    const [u,v]=project(p)
    if(u<left)fit=Math.min(fit,(x-left)/(x-u))
    if(u>right)fit=Math.min(fit,(right-x)/(u-x))
    if(v>bottom)fit=Math.min(fit,(bottom-y)/(v-y))
  }
  if(fit===1)return null
  const reach=scale*(isHeel?.062:.17)+(isHeel?14:15)
  const factor=Math.min(fit,(isHeel?54:78)/reach)
  if(factor*reach<32)return null
  return points.map(([u,v])=>[x+(u-x)*factor,y+(v-y)*factor])
}

// Follow the highlighted muscle only while its shape is readable in profile.
function ankleGuide(viewer){
  const guide=restGuide(viewer,ankle,toes,tilt,ankleMotion.pose,.11)
  const lift=guide.trail.cloneNode(true)
  guide.svg.append(lift)
  const callout=document.createElementNS('http://www.w3.org/2000/svg','g')
  callout.innerHTML='<path stroke="#ffb4a0" stroke-width="1.5"/>'+
    '<text fill="#ffcfb9" font-size="14" font-weight="600"/>'+
    '<circle r="3" fill="#ffcfb9" stroke="#421a21"/>'
  // Keep close-up arrows readable against the blue foot bones.
  const overlay=guide.svg.cloneNode(false)
  overlay.style.cssText='position:absolute;inset:0'
  const nearToes=guide.trail.cloneNode(true),nearHeel=guide.trail.cloneNode(true)
  for(const [i,arrow] of [nearToes,nearHeel].entries()){
    arrow.id='ankle-arrow-'+i
    const outline=document.createElementNS(overlay.namespaceURI,'use')
    outline.setAttribute('href','#'+arrow.id)
    outline.setAttribute('stroke','#071524')
    outline.setAttribute('stroke-width',5)
    const group=document.createElementNS(overlay.namespaceURI,'g')
    group.setAttribute('stroke','#83fff5')
    group.setAttribute('stroke-width',2.5)
    arrow.removeAttribute('stroke')
    arrow.removeAttribute('stroke-width')
    group.append(arrow)
    overlay.append(outline,group)
  }
  viewer.append(overlay)
  guide.svg.append(callout)
  const [line,label,pin]=callout.children
  return {
    remove(){overlay.remove();guide.remove()},
    draw(project,scale,frame){
      const toePath=guide.draw(project,scale,frame)
      const {progress:t,rot,muscles,w,h}=frame
      const rising=t>.5&&Math.abs(rot[6])>.8
      const heelPath=rising&&heelTrail(t,14/scale).map(project)
      const toeArc=ankleSweep(toePath,project,scale,frame)
      const heelArc=rising&&ankleSweep(heelPath,project,scale,frame,true)
      guide.trail.style.display=toeArc?'none':''
      lift.style.display=rising&&!heelArc?'':'none'
      nearToes.style.display=toeArc?'':'none'
      nearHeel.style.display=heelArc?'':'none'
      if(toeArc)drawTrail(nearToes,toeArc,t)
      if(heelArc)drawTrail(nearHeel,heelArc,t)
      else if(rising)drawTrail(lift,heelPath,t)
      const front=t<.5,side=Math.sign(rot[6])*(front?-1:1)
      const [x,y]=project(front?[.095,.24,.002]:[.08,.24,-.075])
      const tx=x+side*(16+.02*scale)
      // A left-facing callout can reach under Overview in either profile.
      // Leave space for the 14 px text above its SVG baseline.
      const ty=frame.mobile&&(y<=50||side<0&&tx<158)?Math.max(68,y-5):y-5
      const point=landscapePhone?.matches?ankleLabel(x,y,side,scale,w,h):
        (side>0?tx+38<w-48:tx>48)?{tx,ty,side}:null
      const visible=muscles&&point&&Math.abs(rot[6])>.8&&y>(frame.mobile?44:50)&&y<h-50&&Math.abs(Math.sin(t*2*Math.PI))>.35
      callout.setAttribute('display',visible?'inline':'none')
      if(!visible)return
      const layer=point.side===side?guide.svg:overlay
      if(callout.parentNode!==layer)layer.append(callout)
      pin.setAttribute('display',point.side===side?'none':'inline')
      pin.setAttribute('cx',x)
      pin.setAttribute('cy',y)
      line.setAttribute('d','M'+[x,y]+'L'+[point.tx-point.side*4,point.ty-4])
      label.setAttribute('x',point.tx)
      label.setAttribute('y',point.ty)
      label.setAttribute('text-anchor',point.side>0?'start':'end')
      const name=front?'Shin':'Calf'
      if(label.textContent!==name)label.textContent=name
    }
  }
}
