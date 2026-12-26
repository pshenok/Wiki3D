// A simplified hinge through the distal end of the left humerus.
// Keep the radius, ulna and hand together with the wrist neutral.
export const elbow=[.212,1.12,-.031]
const maxBend=1.82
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
      const angle=maxBend/2*(1-Math.cos(2*Math.PI*progress))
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
  name:'elbow',label:'Bend elbow',mid:[.22,1.075,.145],yaw:-1.25,
  scale:(w,h,mobile)=>Math.min(w/.70,h*(mobile?.91:1.02)),
  next:progress=>[.25,.5,.75,1].find(p=>p>progress)??0,
  caption:progress=>progress===0?'The gold ring marks the elbow. Watch the wrist follow the dotted arc.':
    progress<.45?'The biceps and brachialis pull the forearm up. This is flexion.':
    progress<=.55?'The wrist follows the dotted arc around the elbow. The hand is closer to the shoulder.':
    progress<1?'The triceps can pull the forearm straight. This is extension.':
    'The arm is straight again. The upper arm stayed still.'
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
export function elbowGuide(viewer){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('width','100%')
  svg.setAttribute('height','100%')
  svg.innerHTML='<path stroke="#82e7e8" stroke-opacity=".65" stroke-width="1.5" stroke-dasharray="3 5" fill="none"/><circle stroke="#ffda87" stroke-width="2" fill="none"/>'
  const [trace,pivot]=svg.children
  viewer.prepend(svg)
  return {
    remove:()=>svg.remove(),
    draw(project,scale){
      const [x,y]=project(elbow)
      pivot.setAttribute('cx',x)
      pivot.setAttribute('cy',y)
      pivot.setAttribute('r',Math.max(10,scale*.035))
      trace.setAttribute('d','M'+path.map(project).join('L'))
    }
  }
}
