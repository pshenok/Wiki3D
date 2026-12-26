// Rotate positions and normals from the original pose on each frame.
export function hingeScene(parts,fixed,pivot,rotation,min,max){
  const groups=[]
  const items=parts.map(part=>{
    if(part.key===fixed)return part
    const vertices=part.vertices.slice()
    groups.push({vertices,source:part.vertices})
    return {...part,vertices,dynamic:true,style:[1,'65d8d4',1,0],min,max}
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

// Landmark shared by the forearm and hand demonstrations.
export const wrist=[.256,.886,.017]

// Keep the resting position visible in profile, behind the moving bones.
export function restGuide(viewer,joint,tip){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('width','100%')
  svg.setAttribute('height','100%')
  svg.innerHTML='<path stroke="#ffda87" stroke-dasharray="3 5" stroke-width="1.5"/>'+
    '<circle stroke="#ffda87" stroke-width="2" fill="none" r="7"/>'
  const [line,ring]=svg.children
  viewer.prepend(svg)
  return {
    remove:()=>svg.remove(),
    draw(project,scale,{rot}){
      svg.setAttribute('opacity',Math.min(1,Math.max(0,3*(Math.abs(rot[6])-.5))))
      const [x,y]=project(tip)
      line.setAttribute('d','M'+project(joint)+'L'+x+','+y)
      ring.setAttribute('cx',x)
      ring.setAttribute('cy',y)
    }
  }
}
