import {jointTarget,bendDegrees,hingeScene,jointSurface,muscleLayer,tipArc,landscapePhone,landscapeLabel} from './hinge.js'

// Simplified side view. Approximate the knee with one hinge and let the
// patella slide through a shorter arc along the front of the femur.
// https://www.orthoinfo.org/bodypart/kneelower-leg/unstable-kneecap/
// https://my.clevelandclinic.org/health/body/21936-thigh-muscles
export const knee=[.081,.476,-.023]
const front=[.082,.46,.012]
const glide=t=>flex(t)*.45
export const flex=t=>-Math.PI/6*(1-Math.cos(2*Math.PI*t))

export function kneeScene(parts,thigh=[]){
  // The front tendon follows the shorter arc of the kneecap.
  const muscles=thigh.filter(d=>['quadriceps_l','hamstrings_l'].includes(d.name)).map(part=>{
    const front=part.name==='quadriceps_l'
    return muscleLayer(part,knee,flex,{
      low:front ? .4 : .41,span:front ? .115 : .17,sign:front?-1:1,
      min:[.01,.33,-.19],max:[.17,1,.06]
    })
  })
  const leg=hingeScene(parts.filter(d=>d.key!=='patella'),'femur',knee,flex,
    [.03,-.02,-.50],[.18,.58,.14])
  // Round the gold kneecap once in the rest pose. The hinge then
  // carries the same surface through every step and reverse seek.
  const caps=parts.filter(d=>d.key==='patella').map(jointSurface)
  const cap=hingeScene(caps,'femur',knee,glide,
    [.06,.41,-.03],[.11,.49,.03])
  for(const part of cap.items)part.style[1]='ffb34d'
  const bones=[...leg.items,...cap.items]
  return {
    bones,items:[...bones,...muscles.map(m=>m.item)],
    move(t){
      leg.move(t)
      cap.move(t)
      for(const muscle of muscles)muscle.move(t)
    }
  }
}

// In landscape the zoom tools sit directly over the kneecap at 6×.
// Aim between its path and the hinge, keeping the camera still on replay.
const kneeCloseup=jointTarget([.081,.46,.002])
export const kneeMotion={
  target(point,zoom,landscape=landscapePhone?.matches){
    return landscape?kneeCloseup.call(this,point,zoom):this.mid
  },
  hasMuscles:true,
  name:'knee',label:'Bend knee',keywords:'thigh hamstrings quadriceps kneecap patella flexion extension shin',
  mid:[.08,.46,-.024],yaw:-1.45,
  scale:(w,h)=>Math.min(w/.53,h*1.9),
  measure:t=>bendDegrees(flex(t)),guide:kneeGuide,
  steps:[
    {from:0,at:0,plain:'Watch the small bone at the front of the knee.',text:'Find the gold kneecap in front of the straight leg.'},
    {from:.10,at:.25,bones:'The shin swings back while the thighbone stays still.',text:'Hamstrings at the back of the thigh bend the knee.'},
    {from:.43,at:.50,text:'The kneecap has slid down a groove in the thighbone.'},
    {from:.56,at:.75,bones:'The shin swings forward as the kneecap slides up.',text:'Quadriceps at the front pull the kneecap up to straighten the leg.'},
    {from:1,at:1,text:'The shin is back in line with the thighbone.'}
  ]
}

// Both anchors sit above the deforming tendon region. Only name the
// pulling muscle while its highlight and the direction arrow are visible.
export function kneePull(t){
  const speed=Math.sin(2*Math.PI*t)
  if(Math.abs(speed)<.01)return null
  return speed>0?{name:'Hamstrings',anchor:[.1,.58,-.055]}:
    {name:'Quadriceps',anchor:[.09,.58,.025]}
}

// Leave room for two digits and the degree sign. At high zoom the
// slider still shows the bend when the model fills the available space.
export function kneeAngleX(jx,y,side,scale,{w,h,mobile,compactLandscape}){
  if(y<62||y>h-64)return null
  const left=compactLandscape?52:mobile?8:w*.0335+56
  const right=w-(mobile&&!compactLandscape&&y<140?54:8)
  if(jx<left||jx>right)return null
  const room=(side>0?jx-left:right-jx)-30
  // Below the muscle name, keep the angle beyond the fully bent shin.
  const clearance=mobile&&!compactLandscape&&h<193?56:0
  const offset=Math.min(Math.max(clearance,.07*scale+12),room)
  return offset>=.05*scale+6?jx-side*offset:null
}

// When the full name would sit above the zoom buttons, use the space
// beside them instead. Measure the resting pose so the label stays put
// as the kneecap glides and the quadriceps label appears above it.
export function compactKneecap(restX,jy,h){
  if(restX<107||restX>=127||jy<108||jy+31>h-64)return null
  return {tx:101,ty:jy+31}
}

const shortPortrait=(mobile,h)=>mobile&&h>=165&&h<228

// On short phones the muscle anchor can sit level with Overview.
// Drop the label below the button without moving the anchor off the muscle.
export function kneePullLabel(px,py,jy,dir,scale,{w,h,mobile,split=false,capY=Infinity}){
  const ty=mobile?Math.max(60,py):py
  const short=shortPortrait(mobile,h)&&(!split||h>=193)
  const tiny=short&&h<193
  if(px<=8||px>=w-8||py<=24||ty>=h-68||ty>=jy-(tiny?6:short?18:32))return null
  // In landscape the zoom stack moves to the left. A short leader
  // can use the space above it unless the kneecap already occupies it.
  if(split&&capY<ty+26)return null
  const left=split&&ty+12>h*.52-60?52:8
  const edge=dir>0?w-(mobile&&!split&&ty<136?54:8):mobile?left:w*.0335+56
  const room=dir*(edge-px)
  const gap=.022*scale+10
  if(room>gap+86&&py>64&&py<jy-38)return {dx:dir*gap,dy:0,font:14}
  if(!mobile||room<(tiny?77:83)||ty-py>(tiny?26:short?21:18))return null
  const narrow=room<88
  return {dx:dir*Math.min(gap,room-(narrow?71:76)),dy:ty-py,font:narrow?12:13}
}

// The arrow sweeps farther than the gold angle. Fit both at a fixed
// radius through the bend and return, even when the ankle is off screen.
const sectorRadius=.14,arrowGap=.018
export function kneeGuideRatio(x,y,w,barTop,side,scale,tools){
  let edge=side<0?w:0
  if(tools&&side<0&&tools.left>x)edge=tools.left
  if(tools&&side>0&&tools.right<x)edge=tools.right
  const room=Math.min(barTop-y-9,Math.abs(edge-x)-9)
  return room>0?Math.min(1,room/((sectorRadius+arrowGap)*scale)):1
}

function kneeGuide(viewer){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('width','100%')
  svg.setAttribute('height','100%')
  svg.innerHTML='<g stroke="#ffda87" stroke-width="1.6" fill="none">'+
    '<path stroke-dasharray="3 4"/><path fill="#ffda87" fill-opacity=".14"/><path/></g>'+
    '<g stroke="#a5fffa" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">'+
    '<g id="knee-arrow"><path/><path d="M-6 -5L0 0L-6 5"/></g></g>'+
    '<g fill="#ffda87" font-size="14" font-weight="600"><text>Kneecap</text><text/></g>'
  const [line,arc,leader]=svg.firstElementChild.children
  const trail=svg.children[1]
  const [curve,arrow]=trail.firstElementChild.children
  // When the arc moves closer to the joint, the shin can completely
  // cover it. Redraw the same path above the model with a dark outline.
  const overlay=svg.cloneNode(false)
  overlay.style.cssText='position:absolute;inset:0'
  overlay.innerHTML='<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+
    '<use href="#knee-arrow" stroke="#071524" stroke-width="6"/>'+
    '<use href="#knee-arrow" stroke="#a5fffa" stroke-width="3"/></g>'
  viewer.append(overlay)
  const [label,angle]=svg.lastElementChild.children
  const pull=document.createElementNS(svg.namespaceURI,'g')
  pull.innerHTML='<path fill="none" stroke="#ffbea6" stroke-width="1.5"/>'+
    '<circle r="3" fill="#ffbea6"/><text fill="#ffbea6" font-size="14" font-weight="600" y="5"/>'
  svg.append(pull)
  const [pointer,,name]=pull.children
  let bar
  viewer.prepend(svg)
  return {
    remove(){svg.remove();overlay.remove()},
    draw(project,scale,{progress:t,rot,w,h,muscles,mobile}){
      const side=-Math.sign(rot[6])
      const [x,y]=project(tipArc(knee,front,glide(t)).at(-1))
      const [jx,jy]=project(knee)
      const tx=x+side*(.038*scale+12)
      const visible=Math.abs(rot[6])>.77&&y>50&&y<h-50
      svg.setAttribute('display',visible?'inline':'none')
      overlay.style.display='none'
      if(!visible)return
      if(!bar||bar.w!==w||bar.h!==h){
        const top=document.getElementById('bar').getBoundingClientRect().top
        const tools=document.querySelector('.tools').getBoundingClientRect()
        const bounds=viewer.getBoundingClientRect()
        bar={w,h,top:top-bounds.top,left:tools.left-bounds.left,right:tools.right-bounds.left}
      }
      const ratio=kneeGuideRatio(jx,jy,w,bar.top,side,scale,bar)
      const tip=[knee[0],knee[1]-sectorRadius*ratio,knee[2]]
      const radians=flex(t)
      line.setAttribute('d','M'+[jx,jy]+'L'+project(tip))
      arc.setAttribute('d','M'+[jx,jy]+'L'+tipArc(knee,tip,radians).map(project).join('L')+'Z')
      // Reserve a second row below the muscle name on short phones.
      const stacked=muscles&&shortPortrait(mobile,h)&&!landscapePhone?.matches&&jy>66
      const compact=landscapePhone?.matches&&side<0&&muscles&&compactKneecap(project(front)[0],jy,h)
      const point=landscapePhone?.matches?compact||landscapeLabel(x,tx,y-8,side,61,w,h):
        (side>0?tx+68<w:tx-68>0)?{tx,ty:y-8}:null
      if(stacked&&point)point.ty=Math.max(87,point.ty)
      const fits=point&&(!!compact||Math.abs(point.tx-x)>.024*scale)
      label.setAttribute('font-size',compact?12:14)
      label.setAttribute('display',fits?'inline':'none')
      leader.setAttribute('display',fits?'inline':'none')
      if(fits){
        leader.setAttribute('d','M'+[x,y]+'L'+[point.tx-side*4,point.ty-4])
        label.setAttribute('x',point.tx)
        label.setAttribute('y',point.ty)
        label.setAttribute('text-anchor',side>0?'start':'end')
      }
      const ay=stacked?Math.max(h<193?83:87,jy-10):jy-10
      const ax=kneeAngleX(jx,ay,side,scale,{w,h,mobile,compactLandscape:landscapePhone?.matches})
      angle.setAttribute('display',ax===null?'none':'inline')
      if(ax!==null)angle.setAttribute('x',ax)
      angle.setAttribute('y',ay)
      angle.setAttribute('text-anchor',side>0?'end':'start')
      const degrees=bendDegrees(radians)
      if(degrees!==angle.textContent)angle.textContent=degrees
      // The same bend occurs twice. Show the direction of the next movement.
      const speed=Math.sin(2*Math.PI*t)
      const opacity=Math.min(1,Math.abs(speed)*2)
      trail.setAttribute('opacity',ratio<1?0:opacity)
      pull.style.display='none'
      if(Math.abs(speed)<.01)return
      const sign=Math.sign(speed)
      const active=muscles&&kneePull(t)
      if(active&&Math.abs(rot[6])>.9){
        const [px,py]=project(active.anchor)
        const dir=-side*sign
        const tag=kneePullLabel(px,py,jy,dir,scale,{w,h,mobile,
          split:landscapePhone?.matches,capY:fits&&dir===side?point.ty:Infinity})
        if(tag){
          pull.style.display=''
          pull.setAttribute('opacity',Math.min(1,Math.abs(speed)*2))
          pull.setAttribute('transform','translate('+px+' '+py+')')
          pointer.setAttribute('d','M0 0L'+[tag.dx-dir*5,tag.dy])
          name.setAttribute('x',tag.dx)
          name.setAttribute('y',tag.dy+5)
          name.setAttribute('font-size',tag.font)
          name.setAttribute('text-anchor',dir>0?'start':'end')
          if(name.textContent!==active.name)name.textContent=active.name
        }
      }
      // Extend the tail on very short arcs so the head still reads as
      // an arrow when the kneecap fills the left side of the screen.
      const radius=(sectorRadius+arrowGap)*scale*ratio
      const span=ratio<1?Math.min(.7,Math.max(.35,21/radius)):.35
      const points=tipArc(knee,tip,radians-sign*.56,-sign*span,arrowGap*ratio).map(project)
      // A clipped arrowhead leaves a line with no direction.
      if(points.some(([u,v])=>u<8||u>w-8||v<8||v>h-8)){
        trail.setAttribute('opacity',0)
        return
      }
      if(ratio<1){
        overlay.style.display=''
        overlay.style.opacity=opacity
      }
      const [a,b]=points[11],[c,d]=points[12]
      curve.setAttribute('d','M'+points.join('L'))
      arrow.setAttribute('transform','translate('+c+' '+d+') rotate('+Math.atan2(d-b,c-a)*180/Math.PI+')')
    }
  }
}
