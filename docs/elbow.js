// A simplified hinge through the distal end of the left humerus.
// Keep the radius, ulna and hand together with the wrist neutral.
export const elbow=[.212,1.12,-.031]
const maxBend=1.82
function bendAngle(progress){
  return maxBend/2*(1-Math.cos(2*Math.PI*progress))
}
export function elbowScene(parts){
  const groups=[]
  const items=parts.map(part=>{
    if(part.key==='humerus')return part
    const vertices=part.vertices.slice()
    groups.push({vertices,source:part.vertices})
    return {...part,vertices,dynamic:true,style:[1,'65d8d4',1,0],
      min:[.19,.70,-.09],max:[.33,1.46,.40]}
  })
  return {
    items,
    move(progress){
      const angle=bendAngle(progress)
      const c=Math.cos(angle),s=Math.sin(angle)
      for(const {vertices,source} of groups){
        if(!angle){vertices.set(source);continue}
        for(let i=0;i<vertices.length;i+=7){
          const y=source[i+1]-elbow[1],z=source[i+2]-elbow[2]
          vertices[i+1]=elbow[1]+c*y+s*z
          vertices[i+2]=elbow[2]-s*y+c*z
          const ny=source[i+4],nz=source[i+5]
          vertices[i+4]=c*ny+s*nz
          vertices[i+5]=-s*ny+c*nz
        }
      }
    }
  }
}

export const elbowMotion={
  measure:progress=>Math.round(bendAngle(progress)*180/Math.PI)+'°',
  name:'elbow',label:'Bend elbow',mid:[.22,1.075,.145],yaw:-1.25,
  scale:(w,h,mobile)=>Math.min(w/.70,h*(mobile?.91:1.02)),
  steps:[
    {from:0,at:0,text:'Start at 0°. Gold shows how far the elbow bends.'},
    {from:0.15,at:.25,text:'The biceps and brachialis bend the elbow (flexion).'},
    {from:0.45,at:.5,text:'At 104° the wrist stops, then changes direction.'},
    {from:0.56,at:.75,text:'The triceps straightens the elbow (extension).'},
    {from:1,at:1,text:'The arm is straight again. The upper arm stayed still.'}
  ]
}

// Project the same wrist landmark as the bones move. The guide sits
// behind the model so it never covers the radius or ulna.
export const wrist=[.256,.886,.017]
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
export function bendArc(progress){
  const angle=bendAngle(progress)
  return Array.from({length:21},(_,i)=>{
    const [,y,z]=wristAt(angle*i/20)
    return [elbow[0],elbow[1]+.55*(y-elbow[1]),elbow[2]+.55*(z-elbow[2])]
  })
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
    <circle stroke="#ffda87" stroke-width="2" fill="none"/>`
  const [trace,trail,gauge,pivot]=svg.children
  const [sector,arc,label]=gauge.children
  const [line,arrow]=trail.children
  viewer.prepend(svg)
  return {
    remove:()=>svg.remove(),
    draw(project,scale,{progress,rot,w,h}){
      const [x,y]=project(elbow)
      pivot.setAttribute('cx',x)
      pivot.setAttribute('cy',y)
      pivot.setAttribute('r',Math.max(10,scale*.035))
      const side=Math.sign(rot[6])
      const offset=Math.max(18,scale*.035+7)
      const tx=x+side*offset
      const fits=side>0?tx+42<w:tx-42>0
      // A foreshortened sector is misleading when viewed along the arm.
      const visible=fits&&y>12&&y<h-12&&Math.abs(rot[6])>.72
      gauge.setAttribute('display',visible?'inline':'none')
      if(visible){
        const curve=bendArc(progress).map(project).join('L')
        sector.setAttribute('d','M'+x+','+y+'L'+curve+'Z')
        arc.setAttribute('d','M'+curve)
        label.setAttribute('x',tx)
        label.setAttribute('y',y)
        label.setAttribute('text-anchor',side>0?'start':'end')
        label.textContent=elbowMotion.measure(progress)
      }
      trace.setAttribute('d','M'+path.map(project).join('L'))
      const points=wristTrail(progress).map(project)
      const [a,b]=points[9],[c,d]=points[11]
      const length=Math.hypot(c-a,d-b)*8
      // Fade out when the bend is seen edge-on or the arc is too short.
      const opacity=Math.min(1,Math.max(0,(length-18)/18),Math.abs(rot[6])*3)
      trail.setAttribute('opacity',opacity)
      if(!opacity)return
      line.setAttribute('d','M'+points.join('L'))
      const angle=Math.atan2(d-b,c-a)*180/Math.PI
      arrow.setAttribute('transform',`translate(${points[10]}) rotate(${angle})`)
    }
  }
}
