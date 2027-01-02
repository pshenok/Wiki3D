import {subdivide} from './anatomy-surface.js'

// Refine only the small bones featured in a close-up. Build the surface
// once so every pose, including reverse playback, uses the same edges.
export function jointSurface(part){
  return part.indices?{...part,...subdivide(part,.00025)}:part
}

// Rotate positions and normals from the original pose on each frame.
export function hingeScene(parts,fixed,pivot,rotation,min,max){
  const groups=[]
  const items=parts.map(part=>{
    if(part.key===fixed)return part
    const vertices=part.vertices.slice()
    groups.push({vertices,source:part.vertices})
    return {...part,vertices,rest:part.vertices,dynamic:true,paintedBone:true,style:[1,'65d8d4',1,0],min,max}
  })
  return {
    items,
    move(progress){
      const angle=rotation(progress)
      const c=Math.cos(angle),s=Math.sin(angle)
      for(const {vertices,source} of groups){
        if(!angle){vertices.set(source);continue}
        for(let i=0;i<vertices.length;i+=7){
          const y=source[i+1]-pivot[1],z=source[i+2]-pivot[2]
          vertices[i+1]=pivot[1]+c*y+s*z
          vertices[i+2]=pivot[2]-s*y+c*z
          const ny=source[i+4],nz=source[i+5]
          vertices[i+4]=c*ny+s*nz
          vertices[i+5]=-s*ny+c*nz
        }
      }
    }
  }
}

// Ease from a view of the whole limb toward the fixed joint on zoom.
// Keep the camera still while the limb moves in either direction.
export function jointTarget(pivot){
  return function(_,zoom){
    if(zoom<=1)return this.mid
    return pivot.map((v,i)=>v+(this.mid[i]-v)/(zoom*zoom))
  }
}

// Shared landmarks for the limb demonstrations.
export const heel=[.075,.015,-.066]
export const wrist=[.256,.886,.017]

// On phones the joint view is centred at 43.7% of the viewer height.
// Keep the lowest point of the fingertip or toe sweep above the 56 px
// toolbar area, with space for the arrow shaft and its head.
export function sweepScale(h,reach,arrow){
  const room=Math.max(.15*h,.563*h-56-arrow-6)
  return room/reach
}

// Show the last part of the motion, including when a reader pauses.
// These demonstrations reverse at one quarter and three quarters.
export function tipTrail(joint,tip,rotation,t,extra=0){
  const start=t<=.25?0:t<=.75?.25:.75
  const end=rotation(t)
  const sweep=end-rotation(start)
  const span=Math.sign(sweep)*Math.min(Math.abs(sweep),.45)
  return tipArc(joint,tip,end,span,extra)
}

export function bendDegrees(angle){
  return Math.round(Math.abs(angle)*180/Math.PI)+'°'
}

// Trace the full excursion from rest independently of the direction arrow.
export function tipArc(joint,tip,end,span=end,extra=0){
  const y=tip[1]-joint[1],z=tip[2]-joint[2]
  const radius=1+extra/Math.hypot(y,z)
  return Array.from({length:13},(_,i)=>{
    const angle=end-span*(1-i/12)
    const c=Math.cos(angle),s=Math.sin(angle)
    return [tip[0],joint[1]+radius*(c*y+s*z),joint[2]+radius*(c*z-s*y)]
  })
}

// Name the pose relative to rest, even on the return trip. Match the
// rounded readout so a fraction of a degree never reads as 0° extension.
export function poseName(angle,positive='Flexion',negative='Extension'){
  return bendDegrees(angle)==='0°'?'Neutral':angle>0?positive:negative
}

// On short landscape screens the zoom toolbar moves from right to left.
export const landscapePhone=globalThis.matchMedia?.('(max-width:760px) and (orientation:landscape) and (max-height:510px)')

// Shorten a leader before it pushes a label under the landscape toolbar.
// On very narrow screens, use the gap between Overview and the zoom stack.
export function landscapeLabel(x,tx,ty,side,width,w,h){
  if(side>0){
    tx=Math.min(tx,w-width-6)
    return tx>=x+14?{tx,ty}:null
  }
  const edge=52+width
  if(x>=edge+14&&ty>=60)return {tx:Math.max(tx,edge),ty}
  const above=Math.min(ty,h*.52-68)
  if(above<60||x<width+22||ty-above>78)return null
  return {tx:Math.max(width+8,tx),ty:above}
}

export function drawTrail(trail,points,progress){
  const [curve,arrow]=trail.children
  const [a,b]=points[0],[c,d]=points[12]
  const length=Math.hypot(c-a,d-b)
  const opacity=Math.min(1,Math.max(0,(length-5)/6),(1-progress)*25)
  trail.setAttribute('opacity',opacity)
  if(!opacity)return
  const [u,v]=points[11]
  const angle=Math.atan2(d-v,c-u)*180/Math.PI
  curve.setAttribute('d','M'+points.join('L'))
  arrow.setAttribute('transform',`translate(${c} ${d}) rotate(${angle})`)
}

// Bring the degree readout closer on narrow screens, but keep the
// numbers clear of the joint. The shaded arc can stand alone at high zoom.
export function gaugeOffset(room,radius,compact=false){
  const offset=Math.min(12+radius,room-34)
  const minimum=6+.75*radius
  if(offset>=minimum)return offset
  // The two digits and degree sign fit in 29 px. Give up the extra
  // text padding before hiding the readout beside the wrist.
  return compact&&room>=minimum+29?minimum:null
}

// Keep the resting position visible in profile, behind the moving bones.
export function restGuide(viewer,joint,tip,rotation,pose,labelOffset=.05){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('width','100%')
  svg.setAttribute('height','100%')
  svg.innerHTML='<path stroke="#ffda87" stroke-dasharray="3 5" stroke-width="1.5"/>'+
    '<circle stroke="#ffda87" stroke-width="2" fill="none" r="7"/>'+
    '<g fill="none" stroke="#83fff5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+
    '<path/><path d="M-4 -4L0 0L-4 4"/></g>'+
    '<g fill="#ffda87"><path fill-opacity=".15"/>'+
    '<text font-size="15" font-weight="600" dominant-baseline="middle" style="font-variant-numeric:tabular-nums"></text>'+
    '<text font-size="12" font-weight="600" dominant-baseline="middle"/></g>'
  const [line,ring,trail,gauge]=svg.children
  const [sector,label,name]=gauge.children
  viewer.prepend(svg)
  return {
    svg,trail,remove:()=>svg.remove(),
    draw(project,scale,{rot,progress,w,h,mobile},minLabelY=0){
      svg.setAttribute('opacity',Math.min(1,Math.max(0,3*(Math.abs(rot[6])-.5))))
      const [jx,jy]=project(joint)
      const side=Math.sign(rot[6])
      const landscape=landscapePhone?.matches
      // Nudge the readout below the last zoom button when it just clears it.
      const ty=mobile&&!landscape&&side>0&&jy>=132?Math.max(jy,140):Math.max(jy,minLabelY)
      const left=landscape?52:mobile?6:w*.0335+56
      const right=w-(mobile&&!landscape&&ty<140?54:6)
      const edge=side>0?right:left
      const room=side*(edge-jx)
      const offset=gaugeOffset(room,labelOffset*scale,landscape&&joint===wrist)
      const visible=jy>14&&jy<h-14&&jx>0&&jx<w&&Math.abs(rot[6])>.72
      gauge.setAttribute('display',visible?'inline':'none')
      const radians=rotation(progress)
      if(visible){
        sector.setAttribute('d','M'+[jx,jy]+'L'+tipArc(joint,tip,radians).map(project).join('L')+'Z')
      }
      const readable=visible&&offset!==null
      label.setAttribute('display',readable?'inline':'none')
      const showName=readable&&room-offset>=48&&ty<h-30
      name.setAttribute('display',showName?'inline':'none')
      if(readable){
        const tx=jx+side*offset
        const space=room-offset
        const x=tx+side*Math.min(space-31,31)
        if(showName){
          name.setAttribute('x',x)
          name.setAttribute('y',ty+15)
          name.setAttribute('text-anchor','middle')
          const text=pose(progress)
          if(name.textContent!==text)name.textContent=text
        }
        label.setAttribute('x',showName?x:tx)
        label.setAttribute('y',ty)
        label.setAttribute('text-anchor',showName?'middle':side>0?'start':'end')
        const degrees=bendDegrees(radians)
        if(label.textContent!==degrees)label.textContent=degrees
      }
      const [x,y]=project(tip)
      line.setAttribute('d','M'+project(joint)+'L'+x+','+y)
      ring.setAttribute('cx',x)
      ring.setAttribute('cy',y)
      // Leave a small screen-space gap between the arc and the bones.
      const points=tipTrail(joint,tip,rotation,progress,15/scale).map(project)
      drawTrail(trail,points,progress)
      return points
    }
  }
}

// Highlight the muscle group driving each half of the demonstration.
const pullColors=Array.from({length:17},(_,i)=>
  [138+7*i,91,100-2*i].map(v=>v.toString(16)).join(''))

// Blend the moving attachment into the fixed upper part of the muscle.
// The transition runs from low to low + span along the vertical axis.
export function muscleLayer(part,joint,rotation,{low,span,sign,min,max}){
  const source=part.vertices,vertices=source.slice()
  const weights=[]
  for(let i=0;i<source.length;i+=7){
    const u=Math.min(1,(source[i+1]-low)/span)
    if(u>=1)continue
    const weight=u<=0?1:1-u*u*(3-2*u)
    const slope=u<=0?0:-6*u*(1-u)/span
    weights.push({i,weight,slope})
  }
  const item={...part,vertices,rest:source,dynamic:true,style:part.style.slice(),min,max}
  return {
    item,
    move(t){
      if(sign){
        const pull=sign*Math.sin(t*2*Math.PI)
        item.style[1]=pullColors[Math.round(16*Math.min(1,Math.max(0,pull)*2))]
      }
      const bend=rotation(t)
      if(!bend){vertices.set(source);return}
      for(const {i,weight,slope} of weights){
        const a=bend*weight,c=Math.cos(a),s=Math.sin(a)
        const y=source[i+1]-joint[1],z=source[i+2]-joint[2]
        vertices[i+1]=joint[1]+c*y+s*z
        vertices[i+2]=joint[2]-s*y+c*z
        // Apply the inverse transpose of the varying rotation to normals.
        const derivative=bend*slope,nx=source[i+3],nz=source[i+5]
        const ny=(source[i+4]+y*derivative*nz)/(1+z*derivative)
        const length=Math.hypot(nx,ny,nz)||1
        vertices[i+3]=nx/length
        vertices[i+4]=(c*ny+s*nz)/length
        vertices[i+5]=(c*nz-s*ny)/length
      }
    }
  }
}
