import {subdivide} from './anatomy-surface.js'

// Approximate centreline in model coordinates, sampled from the esophagus
// and continued through the stomach entrance for the teaching view.
const path=[
  [.0007,1.468,-.007],[.0008,1.435,-.0126],[.0011,1.405,-.0185],
  [.0011,1.375,-.0255],[.001,1.355,-.0288],[.001,1.34,-.029],
  [.0011,1.325,-.0291],[.0014,1.30,-.0268],
  [.0026,1.27,-.020],[.0055,1.24,-.008],[.009,1.225,.001],
  [.013,1.21,.011],[.017,1.2,.016],[.029,1.193,.022],[.055,1.18,.035]
]
// Interpolate by height so the bite, wall and ring keep their timing.
// A shared tangent avoids a camera jerk at each bend. Use the harmonic
// mean of adjacent slopes to avoid overshooting the sampled coordinates.
const slopes=path.slice(1).map((p,i)=>p.map((v,k)=>(v-path[i][k])/(p[1]-path[i][1])))
const tangents=path.map((p,i)=>p.map((_,k)=>{
  if(!i)return slopes[0][k]
  if(i===slopes.length)return slopes[i-1][k]
  const a=slopes[i-1][k],b=slopes[i][k]
  return a*b<=0?0:2*a*b/(a+b)
}))
export function centre(y){
  const i=path.findIndex(p=>p[1]<=y)
  if(i<=0)return path[i===0?0:path.length-1]
  const a=path[i-1],b=path[i],span=b[1]-a[1],t=(y-a[1])/span,u=1-t
  const axis=k=>a[k]+(b[k]-a[k])*t*t*(3-2*t)
    +span*t*u*(u*tangents[i-1][k]-t*tangents[i][k])
  return [axis(0),y,axis(2)]
}
export const squeezeOffset=.029
export function wave(y,food,gradient){
  // The tube opens around the bite and narrows just behind it.
  const offset=y-food
  const bulge=1.05*Math.exp(-((offset/.017)**2))
  const pinch=.58*Math.exp(-(((offset-squeezeOffset)/.012)**2))
  // Differentiate both curves while their values are available.
  if(gradient)gradient.slope=2*((offset-squeezeOffset)*pinch/.012**2-offset*bulge/.017**2)
  return 1+bulge-pinch
}

const biteRadius=.013
function bite(){
  // Use a single vertex at each pole. Smooth the silhouette at close
  // range and derive the normals from the ellipsoid's two radii.
  const width=.007,rows=32,columns=48
  const vertices=[0,biteRadius,0,0,1,0,1],indices=[]
  for(let j=1;j<rows;j++){
    const a=Math.PI*j/rows
    for(let k=0;k<columns;k++){
      const b=2*Math.PI*k/columns,x=Math.sin(a)*Math.cos(b),y=Math.cos(a),z=Math.sin(a)*Math.sin(b)
      const ny=y*width/biteRadius,n=Math.hypot(x,ny,z)
      vertices.push(width*x,biteRadius*y,width*z,x/n,ny/n,z/n,1)
    }
  }
  const south=vertices.length/7
  vertices.push(0,-biteRadius,0,0,-1,0,1)
  for(let j=0;j<rows-1;j++){
    const start=1+j*columns
    for(let k=0;k<columns;k++){
      const i=start+k,h=start+(k+1)%columns
      if(j===0)indices.push(0,h,i)
      if(j===rows-2)indices.push(i,h,south)
      else indices.push(i,h,i+columns,h,h+columns,i+columns)
    }
  }
  return {name:'bite',style:[1,'ffdc56',1,0],vertices:new Float32Array(vertices),indices:new Uint16Array(indices),dynamic:true,
    min:[-.02,1.15,-.05],max:[.08,1.48,.06]}
}

export function swallowScene(tube,stomach){
  const food=bite(),offsets=food.vertices.slice()
  food.rest=offsets
  // Split the long wall faces once so the travelling bulge bends smoothly.
  const surface=tube.indices?subdivide(tube):tube
  const source=surface.vertices
  const wall={...tube,indices:surface.indices,vertices:source.slice(),rest:source,dynamic:true,cutaway:true,style:[1,'ffac92',.40,1],
    min:[-.02,1.19,-.05],max:[.04,1.47,.04]}
  const axis=[],gradient={slope:0}
  for(let i=0;i<source.length;i+=7){
    const y=source[i+1],[cx,,cz]=centre(y)
    // The wall expands about a curved axis. Project its local tangent
    // onto the horizontal normal once, averaging across path joins.
    const a=centre(y-.0005),b=centre(y+.0005)
    const tangent=((b[0]-a[0])*source[i+3]+(b[2]-a[2])*source[i+5])/.001
    axis.push([cx,tangent,cz])
  }
  return {
    items:[food,{...stomach,cutaway:true,style:[1,'ffa389',.51,1]},wall],
    move(progress){
      const y=biteHeight(progress),position=centre(y)
      // Follow the local slope of the tube while keeping horizontal
      // slices circular for the ring diagram. Release the tilt at entry.
      const top=centre(y+biteRadius),bottom=centre(y-biteRadius)
      const tilt=Math.min(1,Math.max(0,(.93-progress)/.08))/(2*biteRadius)
      const sx=(top[0]-bottom[0])*tilt,sz=(top[2]-bottom[2])*tilt
      const bite=food.vertices
      for(let i=0;i<offsets.length;i+=7){
        const dy=offsets[i+1]
        bite[i]=position[0]+offsets[i]+sx*dy
        bite[i+1]=y+dy
        bite[i+2]=position[2]+offsets[i+2]+sz*dy
        const nx=offsets[i+3],nz=offsets[i+5],ny=offsets[i+4]-sx*nx-sz*nz
        const length=Math.hypot(nx,ny,nz)
        bite[i+3]=nx/length;bite[i+4]=ny/length;bite[i+5]=nz/length
      }
      const v=wall.vertices,strength=Math.min(1,(1-progress)*24)
      for(let i=0;i<v.length;i+=7){
        const [cx,tangent,cz]=axis[i/7],py=source[i+1]
        const scale=1+(wave(py,y,gradient)-1)*strength,dx=source[i]-cx,dz=source[i+2]-cz
        v[i]=cx+dx*scale
        v[i+2]=cz+dz*scale
        const slope=strength*gradient.slope
        const nx=source[i+3],nz=source[i+5],ny=source[i+4]*scale+(scale-1)*tangent-slope*(nx*dx+nz*dz)
        const length=Math.hypot(nx,ny,nz)||1
        v[i+3]=nx/length;v[i+4]=ny/length;v[i+5]=nz/length
      }
      return position
    }
  }
}

// At 97% the back of the bite still intersects the ring. Keep the
// passage open through the final slice, including on a reverse seek.
const openingStart=.72,fullyOpen=.8,closingStart=.98
export const swallowMotion={
  guide:swallowGuide,name:'swallowing',label:'Swallow',mid:[.021,1.295,.012],yaw:-.32,
  scale:(w,h,mobile)=>Math.min(w/.23,h*(mobile?1.72:1.86)),
  // Keep the first bite below Overview and the stomach above Guides.
  // Use the same framing for every step so the tube stays still.
  fitSwallow(cy,scale,top,bottom){
    if(bottom<=top)return {cy,scale}
    const above=biteHeight(0)+biteRadius-this.mid[1]
    const below=this.mid[1]-1.119 // lower edge of the stomach mesh
    scale=Math.min(scale,(bottom-top)/(above+below))
    return {cy:Math.max(top+above*scale,Math.min(cy,bottom-below*scale)),scale}
  },
  // Follow the bite more closely at higher magnification. Keep the
  // opening view unchanged and some visible travel along the tube.
  target(point,zoom){
    if(!point||zoom<=1)return this.mid
    // Frame the contraction and bite together in close-up, easing back
    // to the bite alone as it reaches the stomach entrance.
    const target=point.map((v,i)=>v+(this.mid[i]-v)/(zoom*zoom))
    const t=Math.max(0,Math.min(1,(point[1]-biteHeight(.8))/(biteHeight(.62)-biteHeight(.8))))
    target[1]+=squeezeOffset*.5*(1-1/zoom)*t*t*(3-2*t)
    return target
  },
  keywords:'food bite peristalsis oesophagus',
  steps:[
    {from:0,at:0,text:'The yellow bite enters the esophagus.'},
    {from:0.12,at:.4,text:'Muscles squeeze behind the bite to push it along.'},
    {from:openingStart,at:fullyOpen,text:'A ring of muscle relaxes at the stomach entrance.'},
    {from:0.88,at:.93,text:'The bite slides through the open ring.'},
    {from:closingStart,at:1,text:'The ring closes to help keep food in the stomach.'}
  ]
}

// Schematic cross section through the stomach entrance. Use the same
// ellipsoid and travel as the 3D bite, including when scrubbing backwards.
const entrance=centre(biteHeight(.93))
function biteHeight(progress){return 1.454-.274*progress}
// Track the same contraction as the wall mesh, including on reverse seeks.
export function squeezeAtHeight(y){
  return squeezeAt((biteHeight(0)-y)/(biteHeight(0)-biteHeight(1)))
}
export function squeezeAt(progress){
  const opacity=Math.max(0,Math.min(1,(progress-.09)/.05,(.72-progress)/.05))
  return {point:centre(biteHeight(progress)+squeezeOffset),opacity}
}

export function ringSection(progress){
  const distance=(biteHeight(progress)-entrance[1])/biteRadius
  const slice=Math.sqrt(Math.max(0,1-distance*distance))
  const t=Math.max(0,Math.min(1,(progress-openingStart)/(fullyOpen-openingStart),(1-progress)/(1-closingStart)))
  return {opening:t*t*(3-2*t),slice}
}

export function ringLabel(progress,compact){
  if(progress<=openingStart||progress===1)return compact?'Closed':'Ring closed'
  if(progress<fullyOpen)return 'Opening'
  if(progress<=closingStart)return compact?'Open':'Ring open'
  return 'Closing'
}

// Let the folds flatten as the passage opens. Keep the inner lining
// between the moving rim and the outer circular muscle in either direction.
export function ringProfile(opening){
  const rim=23*opening
  const lining=19+6*opening
  return {rim,lining,depth:lining-rim}
}

// Leave space between the bite and the inset for the squeeze arrows.
// The narrowest landscape layout gives the model only half the screen.
export function ringInsetSize(w,h,mobile,rightInset){
  const normal=Math.min(1.55,Math.max(.86,Math.min(w,h)/(mobile?380:450)))
  return rightInset?Math.min(normal,Math.max(.62,(w/2-29)/88)):normal
}

// On short portrait screens the guide buttons sit beside the caption.
export function ringInsetPosition(w,h,mobile,rightInset,x){
  const size=ringInsetSize(w,h,mobile,rightInset)
  const gutter=mobile?0:w*.0335+56
  const compact=mobile&&!rightInset&&w>=300&&h>=165&&h<190
  const preferred=compact?Math.min(52,w*.155):Math.max(w*.21,gutter+47*size)
  const cx=rightInset?w-47*size:Math.min(preferred,x-78*size)
  const cy=compact?91:h*(rightInset?.35:.47)
  const fits=(h>=190||compact)&&(rightInset?cx-x>72*size:cx>gutter+45*size)
  return {size,gutter,cx,cy,fits}
}

// The cross section still explains the action when its 3D location
// passes behind the toolbar. Fade only the pointer as it approaches.
export function ringPointerOpacity(x,y,radius,controls){
  let opacity=1
  for(const {left,right,top,bottom} of controls){
    const gap=Math.max(left-x,x-right,top-y,y-bottom)-radius
    opacity=Math.min(opacity,Math.max(0,(gap-1)/8))
  }
  return opacity
}

// After a pan, keep both arrows together and move the caption to
// whichever side has room. The controls stay fixed over the model.
export function squeezeLayout(left,right,y,start,end,controls){
  for(const box of controls){
    if(y<box.top-12||y>box.bottom+12)continue
    if(box.right<=left)start=Math.max(start,box.right+2)
    else if(box.left>=right)end=Math.min(end,box.left-2)
    else return null
  }
  if(left<=start||right>=end)return null
  return right+76<end?'right':left>start+76?'left':'arrows'
}

export function swallowGuide(viewer){
  const split=matchMedia('(max-width:760px) and (orientation:landscape) and (max-height:510px)')
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('width','100%')
  svg.setAttribute('height','100%')
  svg.style.position='absolute'
  svg.innerHTML=`
    <defs>
      <linearGradient id="muscleBand" x2="0" y2="1">
        <stop stop-color="#ffc6a4"/><stop offset=".55" stop-color="#ec876b"/><stop offset="1" stop-color="#aa5146"/>
      </linearGradient>
      <radialGradient id="ringLining">
        <stop stop-color="#691f33"/><stop offset=".55" stop-color="#c95750"/>
        <stop offset=".92" stop-color="#ffad8c"/><stop offset="1" stop-color="#ed8065"/>
      </radialGradient>
      <radialGradient id="foodSlice" cx=".36" cy=".28" r=".72">
        <stop stop-color="#fff4ac"/><stop offset="1" stop-color="#f4b52d"/>
      </radialGradient>
    </defs>
    <path fill="none" stroke="#ffc6a4" stroke-opacity=".8" stroke-dasharray="3 3"/>
    <circle fill="none" stroke="#ffc6a4" stroke-width="1.5"/>
    <g>
      <circle r="40" fill="#102136" stroke="#ffc6a4" stroke-opacity=".5"/>
      <circle r="33" fill="url(#muscleBand)"/>
      <g fill="none" stroke="#843932" stroke-opacity=".38" stroke-width="1.2">
        <circle/><circle/><circle/>
      </g>
      <circle fill="url(#ringLining)" stroke="#a64742" stroke-width="1"/>
      <g>
        ${Array.from({length:9},(_,i)=>`<g transform="rotate(${40*i})"><g>
          <path d="M0 0 Q.45 -3 1 0 Q.55 -1 .1 3Z" fill="#ffceb0" opacity=".58"/>
          <path d="M0 0 Q.5 5 .9 0 Q.55 2 0 -1Z" fill="#81293a"/>
        </g></g>`).join('')}
      </g>
      <circle fill="#101b2a" stroke="#9c493f" stroke-width="3"/>
      <circle fill="url(#foodSlice)"/>
      <text fill="#ffdfce" font-size="14" text-anchor="middle" y="58">Muscle ring</text>
    </g>
    <g fill="#83fff5">
      <g fill="none" stroke="#83fff5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M-16 0H0M-5 -5L0 0L-5 5"/>
        <path d="M16 0H0M5 -5L0 0L5 5"/>
      </g>
      <text font-size="14" font-weight="600" dominant-baseline="middle">Squeeze</text>
    </g>`
  const [,line,target,inset,squeeze]=svg.children
  const [arrows,label]=squeeze.children
  const [,,fibres,lining,folds,hole,food,caption]=inset.children
  let lastOpening,lastSize,width,height,controls
  viewer.append(svg)
  return {
    remove:()=>svg.remove(),
    draw(project,scale,{progress,w,h,mobile}){
      const [x,y]=project(entrance)
      // Landscape phones put zoom controls on the left. Keep the ring
      // above the stomach on the opposite side, with its caption visible.
      const rightInset=split.matches
      const {size,gutter,cx,cy,fits}=ringInsetPosition(w,h,mobile,rightInset,x)
      const radius=Math.max(10,.019*scale)
      const visible=fits&&(!rightInset||x>48+radius)&&x<w-radius&&y>radius&&y<h-radius&&radius<.12*w
      inset.style.display=visible?'':'none'
      if(width!==w||height!==h){
        width=w
        height=h
        const area=viewer.getBoundingClientRect()
        controls=['#bar','#home','.tools'].map(selector=>{
          const box=document.querySelector(selector).getBoundingClientRect()
          return {left:box.left-area.left,right:box.right-area.left,
            top:box.top-area.top,bottom:box.bottom-area.top}
        })
      }
      const pointer=visible?ringPointerOpacity(x,y,radius,controls):0
      for(const el of [line,target]){
        el.style.display=pointer?'':'none'
        el.style.opacity=pointer
      }
      const {point,opacity}=squeezeAt(progress)
      const [sx,sy]=project(point)
      const gap=Math.max(8,scale*.008+3)
      const left=sx-gap-18,right=sx+gap+18
      const besideRing=visible&&sy>=cy-43*size-12&&sy<=cy+64*size+12
      const start=besideRing&&!rightInset?cx+43*size:gutter
      const end=besideRing&&rightInset?cx-43*size:w-8
      const show=opacity>0&&sy>16&&sy<h-16&&
        squeezeLayout(left,right,sy,start,end,controls)
      squeeze.style.display=show?'':'none'
      if(show){
        squeeze.setAttribute('opacity',opacity)
        squeeze.setAttribute('transform',`translate(${sx} ${sy})`)
        arrows.firstElementChild.setAttribute('transform',`translate(${-gap} 0)`)
        arrows.lastElementChild.setAttribute('transform',`translate(${gap} 0)`)
        const onLeft=show==='left'
        label.setAttribute('text-anchor',onLeft?'end':'start')
        label.setAttribute('x',onLeft?-gap-23:gap+23)
        label.style.display=show==='arrows'?'none':''
      }
      if(!visible)return
      const state=ringLabel(progress,size<.86)
      if(caption.textContent!==state)caption.textContent=state
      if(size!==lastSize){
        lastSize=size
        caption.setAttribute('font-size',Math.max(14,12/size))
      }
      const angle=Math.atan2(y-cy,x-cx)
      const {opening,slice}=ringSection(progress)
      line.setAttribute('d',`M${cx} ${cy}L${x-radius*Math.cos(angle)} ${y-radius*Math.sin(angle)}`)
      target.setAttribute('cx',x)
      target.setAttribute('cy',y)
      target.setAttribute('r',radius)
      inset.setAttribute('transform',`translate(${cx} ${cy}) scale(${size})`)
      if(opening!==lastOpening){
        lastOpening=opening
        const profile=ringProfile(opening)
        hole.setAttribute('r',profile.rim)
        lining.setAttribute('r',profile.lining)
        for(let i=0;i<3;i++){
          fibres.children[i].setAttribute('r',profile.lining+(33-profile.lining)*(i+1)/4)
        }
        const transform=`translate(${profile.rim} 0) scale(${profile.depth} ${1-.65*opening})`
        for(const fold of folds.children)fold.firstElementChild.setAttribute('transform',transform)
      }
      food.setAttribute('r',18*slice)
    }
  }
}
