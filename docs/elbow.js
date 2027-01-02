import {hingeScene,jointSurface,jointTarget,wrist,landscapePhone} from './hinge.js'
// A simplified hinge through the distal end of the left humerus.
// Keep the radius, ulna and hand together with the wrist neutral.
export const elbow=[.212,1.12,-.031]
const maxBend=1.82
function bendAngle(progress){
  return maxBend/2*(1-Math.cos(2*Math.PI*progress))
}
export function elbowScene(parts){
  // Rotate the same refined hand used in the wrist lesson together
  // with the forearm. The upper arm remains fixed at source resolution.
  const arm=parts.map(part=>part.key==='humerus'?part:jointSurface(part))
  return hingeScene(arm,'humerus',elbow,bendAngle,[.19,.70,-.09],[.33,1.46,.40])
}

// In the opening profile the fingertips swing left of centre while
// the upper arm stays on the right. Leave space beside the zoom buttons.
function elbowFrame(width,height,toolsRight){
  const normal=elbowMotion.scale(width,height,true)
  const room=width-toolsRight-10
  if(room<=0)return {scale:normal,shift:0}
  const scale=Math.min(normal,room/.40)
  const shift=Math.max(0,toolsRight+5+.205*scale-width/2)
  return {scale,shift}
}

export const elbowMotion={
  landscapeFrame:elbowFrame,
  // In portrait the straight arm reaches lowest. Reserve the full
  // shoulder-to-fingertip span at every step so the pivot stays put.
  portraitFrame(cy,scale,barTop){
    if(barTop<=8)return {cy,scale}
    scale=Math.min(scale,(barTop-8)/.69)
    return {cy:Math.min(cy,barTop-4-.345*scale),scale}
  },
  measure:progress=>Math.round(bendAngle(progress)*180/Math.PI)+'°',
  name:'elbow',label:'Bend elbow',mid:[.22,1.075,.145],yaw:-1.25,
  scale:(w,h,mobile)=>Math.min(w/.70,h*(mobile?.91:1.02)),
  target:jointTarget(elbow),
  keywords:'flexion extension straightening biceps triceps brachialis muscles',
  steps:[
    {from:0,at:0,plain:'Start with the arm straight. Watch the forearm.',text:'Start at 0°. Gold shows how far the elbow bends.'},
    {from:0.15,at:.25,text:'The biceps and brachialis shorten to bend the elbow.'},
    {from:0.45,at:.5,text:'At 104° the wrist stops, then changes direction.'},
    {from:0.56,at:.75,text:'The triceps shortens to straighten the elbow.'},
    {from:1,at:1,text:'The arm is straight again. The upper arm stayed still.'}
  ]
}

// Project the same wrist landmark as the bones move. The guide sits
// behind the model so it never covers the radius or ulna.
export {wrist}
export function wristAt(angle){
  const y=wrist[1]-elbow[1],z=wrist[2]-elbow[2]
  return [wrist[0],elbow[1]+Math.cos(angle)*y+Math.sin(angle)*z,
    elbow[2]-Math.sin(angle)*y+Math.cos(angle)*z]
}
const path=Array.from({length:41},(_,i)=>wristAt(maxBend*i/40))
// The same pose occurs twice. Trace the last part of the wrist's trip
// so a paused frame still shows which way the forearm was moving.
export function wristTrail(progress){
  const angle=bendAngle(progress)
  const direction=progress<=.5?1:-1
  const distance=direction===1?angle:maxBend-angle
  const span=Math.min(distance,.95)
  return Array.from({length:17},(_,i)=>wristAt(angle-direction*span*(1-i/16)))
}

// Measure rotation about the hinge, independent of camera perspective.
// Draw in the plane perpendicular to the hinge through the elbow.
const arcFraction=.55
const arcRadius=arcFraction*Math.hypot(wrist[1]-elbow[1],wrist[2]-elbow[2])
export function bendArc(progress){
  const angle=bendAngle(progress)
  return Array.from({length:21},(_,i)=>{
    const [,y,z]=wristAt(angle*i/20)
    return [elbow[0],elbow[1]+arcFraction*(y-elbow[1]),elbow[2]+arcFraction*(z-elbow[2])]
  })
}

// These schematic lengths illustrate opposing actions during a simple bend.
// https://openstax.org/books/anatomy-and-physiology/pages/11-1-interactions-of-skeletal-muscles-their-fascicle-arrangement-and-their-lever-systems
export function musclePair(progress){
  const flex=bendAngle(progress)/maxBend
  const speed=progress%0.5===0?0:Math.sin(2*Math.PI*progress)
  return [flex,1-flex].map((shortening,i)=>({
    length:1-.36*shortening,
    pull:Math.max(0,Math.min(1,(i?-speed:speed)*3))
  }))
}

// Keep both muscles outside the wrist sweep. On short phones the
// angle fits between the drawings, opposite the moving forearm.
export function muscleLayout(x,y,scale,{w,h,mobile,rot,split=landscapePhone?.matches}){
  if(Math.abs(rot[6])<=.72)return null
  const compact=mobile&&!split&&w>=300&&h>=165
  if(h<=228&&!compact)return null
  const reverse=rot[6]<0
  if(split){
    const room=reverse?x-52:w-x
    const size=Math.min(1,h/300,(room-14)/94)
    const cx=reverse?52+46*size:w-8-46*size
    const top=cx-46*size<115?48:0
    if(size<=.68||y<top+88*size||y>h-83*size-40)return null
    return {cx,cy:y,size,offset:54}
  }
  const gutter=reverse?(mobile?65:12):mobile?6:w*.0335+68
  // Below 263 px of viewer height the drawings still fit between
  // Overview and the bottom bar. Retain clearance for the wrist sweep.
  const heightScale=mobile?Math.max(.84,h/320):h/320
  const size=Math.min(1.4,heightScale,((reverse?w-x:x)-.415*scale-gutter)/104)
  if(h<=228||size<=.82){
    // Two compact rows fit below Overview and beside the bottom bar.
    // The reverse profile leaves the angle on this side instead of the hand.
    const clearance=reverse?Math.max(18,.035*scale+7)+42:.415*scale
    const row=Math.min(.70,(x-clearance-8)/86)
    if(!compact||row<.62)return null
    return {cx:7+43*row,cy:Math.max(104,h*.52),size:row,offset:35}
  }
  const inset=gutter+48*size
  return {cx:reverse?w-inset:inset,cy:h*.52,size,offset:41}
}

function muscleDiagram(name){
  return `<g>
    <text text-anchor="middle" y="-17" font-weight="600">${name}</text>
    <g>
      <path d="M-43 0H43" stroke="#f9e1c5" stroke-width="4"/>
      <path d="M-38 0Q0 -17 38 0Q0 17 -38 0" fill="url(#armFibres)"/>
      <path d="M-34 0Q0 -9 34 0M-34 0Q0 9 34 0M-34 0H34" stroke="#ffcfac" stroke-opacity=".55" fill="none"/>
    </g>
    <path d="M-39 17H-10L-15 12M-10 17L-15 22M39 17H10L15 12M10 17L15 22"
      stroke="#83fff5" stroke-width="2" fill="none" stroke-linejoin="round"/>
  </g>`
}

// Only keep the uninterrupted part of the trail leading to the wrist.
// At high zoom a tail behind the controls can look like a second arrow.
export function visibleWristTrail(points,w,h,bar){
  let first=points.length
  while(first){
    const [x,y]=points[first-1]
    if(x<8||x>w-8||y<8||y>h-8)break
    if(y>=bar.top-8&&x>=bar.left-8&&x<=bar.right+8)break
    first--
  }
  return first?points.slice(first):points
}

// Follow a point nearer the elbow when the wrist leaves the viewer.
// Fit the complete sweep so the arrow and angle share
// a stable scale throughout both halves of the movement.
export function elbowSweepRatio(sweep,x,y,w,barTop,mobile,landscape){
  const left=landscape?53:mobile?9:w*.0335+59
  const right=w-(mobile&&!landscape?59:9)
  const top=mobile?56:9,bottom=barTop-9
  if(x<=left||x>=right||y<=top||y>=bottom)return 1
  let ratio=1
  for(const [a,b] of sweep){
    if(a<left)ratio=Math.min(ratio,(x-left)/(x-a))
    if(a>right)ratio=Math.min(ratio,(right-x)/(a-x))
    if(b<top)ratio=Math.min(ratio,(y-top)/(y-b))
    if(b>bottom)ratio=Math.min(ratio,(bottom-y)/(b-y))
  }
  return ratio
}

export function elbowGuide(viewer){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('width','100%')
  svg.setAttribute('height','100%')
  svg.innerHTML=`
    <path stroke="#82e7e8" stroke-opacity=".65" stroke-width="1.5" stroke-dasharray="3 5" fill="none"/>
    <g stroke="#83fff5" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5">
      <path/><path d="M-6 -5L0 0L-6 5"/>
    </g>
    <g fill="#ffda87">
      <path fill-opacity=".12"/>
      <path fill="none" stroke="#ffda87" stroke-width="1.5"/>
      <text font-size="15" font-weight="600" dominant-baseline="middle" style="font-variant-numeric:tabular-nums"></text>
    </g>
    <circle stroke="#ffda87" stroke-width="2" fill="none"/>
    <g stroke-linecap="round">
      ${muscleDiagram('Biceps')}
      ${muscleDiagram('Triceps')}
    </g>
    <defs>
      <linearGradient id="armFibres" x2="0" y2="1">
        <stop stop-color="#ffbf96"/><stop offset=".5" stop-color="#eb7965"/><stop offset="1" stop-color="#98363c"/>
      </linearGradient>
    </defs>`
  const [trace,trail,gauge,pivot,pair]=svg.children
  const [sector,arc,label]=gauge.children
  const [line,arrow]=trail.children
  // A shortened arrow crosses the forearm at high zoom. Draw just
  // that arrow over the bones, with a dark edge against the turquoise.
  const overlay=svg.cloneNode(false)
  overlay.style.cssText='position:absolute;inset:0;pointer-events:none'
  line.id='elbow-trail'
  arrow.id='elbow-tip'
  overlay.innerHTML=`<g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g stroke="#071524" stroke-width="5"><use href="#elbow-trail"/><use href="#elbow-tip"/></g>
    <g stroke="#83fff5" stroke-width="2.5"><use href="#elbow-trail"/><use href="#elbow-tip"/></g>
  </g>`
  viewer.append(overlay)
  let bar
  viewer.prepend(svg)
  return {
    remove(){overlay.remove();svg.remove()},
    draw(project,scale,{progress,rot,w,h,mobile}){
      const [x,y]=project(elbow)
      const layout=muscleLayout(x,y,scale,{rot,w,h,mobile})
      pair.setAttribute('display',layout?'inline':'none')
      if(layout){
        const {cx,cy,size,offset}=layout
        pair.setAttribute('transform',`translate(${cx} ${cy}) scale(${size})`)
        pair.setAttribute('font-size',Math.max(14,13/size))
        musclePair(progress).forEach(({length,pull},i)=>{
          const row=pair.children[i]
          row.setAttribute('transform',`translate(0 ${i?offset:-offset})`)
          const [name,body,arrows]=row.children
          name.setAttribute('fill',pull>.2?'#83fff5':'#d2deeb')
          body.setAttribute('transform',`scale(${length} ${1/Math.sqrt(length)})`)
          arrows.setAttribute('opacity',pull)
        })
      }
      pivot.setAttribute('cx',x)
      pivot.setAttribute('cy',y)
      pivot.setAttribute('r',Math.max(10,scale*.035))
      const side=Math.sign(rot[6])
      const offset=Math.max(18,scale*.035+7)
      const tx=x+side*offset
      const fits=side>0?tx+42<w:tx-42>(landscapePhone?.matches?52:0)
      if(!bar||bar.w!==w||bar.h!==h){
        const bounds=viewer.getBoundingClientRect()
        const rect=document.getElementById('bar').getBoundingClientRect()
        bar={w,h,left:rect.left-bounds.left,right:rect.right-bounds.left,top:rect.top-bounds.top}
      }
      const sweep=path.map(project)
      const ratio=elbowSweepRatio(sweep,x,y,w,bar.top,mobile,landscapePhone?.matches)
      const inset=([a,b])=>[x+(a-x)*ratio,y+(b-y)*ratio]
      const guidePoint=ratio===1?project:p=>inset(project(p))
      // A narrow phone can still show the gold sweep when the number
      // only fits beside the slider.
      const radius=arcRadius*scale*ratio
      const sweepFits=landscapePhone?.matches&&side>0&&x-radius>52&&x<w-12&&y-radius>44&&y+radius<h-56
      // A foreshortened sector is misleading when viewed along the arm.
      const visible=(fits||sweepFits)&&y>12&&y<h-12&&Math.abs(rot[6])>.72
      gauge.setAttribute('display',visible?'inline':'none')
      if(visible){
        const curve=bendArc(progress).map(guidePoint).join('L')
        sector.setAttribute('d','M'+x+','+y+'L'+curve+'Z')
        arc.setAttribute('d','M'+curve)
        label.setAttribute('display',fits?'inline':'none')
        label.setAttribute('x',tx)
        label.setAttribute('y',y)
        label.setAttribute('text-anchor',side>0?'start':'end')
        label.textContent=elbowMotion.measure(progress)
      }
      trace.setAttribute('d','M'+(ratio===1?sweep:sweep.map(inset)).join('L'))
      const points=visibleWristTrail(wristTrail(progress).map(guidePoint),w,h,bar)
      const last=points.length-1
      overlay.style.display='none'
      if(last<2){trail.setAttribute('opacity',0);return}
      const tip=Math.min(last-1,Math.round(last*.625))
      const [a,b]=points[tip-1],[c,d]=points[tip+1]
      const length=Math.hypot(c-a,d-b)*last/2
      // Fade out when the bend is seen edge-on or the arc is too short.
      const fade=ratio<1?(length-10)/12:(length-18)/18
      const opacity=Math.min(1,Math.max(0,fade),Math.abs(rot[6])*3)
      trail.setAttribute('opacity',ratio<1?0:opacity)
      if(ratio<1&&opacity){
        overlay.style.display=''
        overlay.setAttribute('opacity',opacity)
      }
      if(!opacity)return
      line.setAttribute('d','M'+points.join('L'))
      const angle=Math.atan2(d-b,c-a)*180/Math.PI
      arrow.setAttribute('transform',`translate(${points[tip]}) rotate(${angle})`)
    }
  }
}
