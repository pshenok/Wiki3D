// Approximate joint axis between the condyles of the source mandible.
// Illustrate the combined pivot and glide described by NIDCR (page 2).
// https://www.nidcr.nih.gov/sites/default/files/2022-02/tmj-disorders-archived.pdf
// The teeth mesh contains both arches. Classify whole connected pieces
// by the height of the roots so the crowns stay attached at every angle.
export function jawMask({name,vertices,indices}){
  const parent=Uint16Array.from({length:vertices.length/7},(_,i)=>i)
  function root(i){
    while(parent[i]!==i)i=parent[i]
    return i
  }
  for(let i=0;i<indices.length;i+=3){
    const r=root(indices[i])
    parent[root(indices[i+1])]=r
    parent[root(indices[i+2])]=r
  }
  const moving=new Set()
  for(let i=0;i<parent.length;i++){
    const y=vertices[i*7+1]
    if(name==='teeth'?y<1.527:y>1.56)moving.add(root(i))
  }
  return Uint8Array.from(parent,i=>Number(moving.has(root(i))))
}

const pivotY=1.578,pivotZ=-.007
export function jawPose(progress){
  const opening=(1-Math.cos(progress*2*Math.PI))/2
  const glide=opening*opening
  return {angle:.36*opening,y:pivotY-.004*glide,z:pivotZ+.009*glide}
}

export function jawScene(parts){
  const groups=[]
  const items=parts.map(d=>{
    if(d.name!=='mandible'&&d.name!=='teeth')return d
    const mask=jawMask(d),vertices=d.vertices.slice()
    groups.push({source:d.vertices,vertices,mask})
    const moved={...d,vertices,dynamic:true,min:[-.055,1.46,-.05],max:[.055,1.59,.09]}
    if(d.name==='mandible'){
      moved.style=[1,'5dd6ce',1,0]
      // The separate hyoid below the jaw is not part of the hinge.
      moved.indices=d.indices.filter(i=>mask[i])
    }
    return moved
  })
  return {
    items,
    move(progress){
      const pose=jawPose(progress)
      const c=Math.cos(pose.angle),s=Math.sin(pose.angle)
      for(const {source,vertices,mask} of groups){
        if(!pose.angle){vertices.set(source);continue}
        for(let i=0;i<source.length;i+=7){
          if(!mask[i/7])continue
          const y=source[i+1]-pivotY,z=source[i+2]-pivotZ
          vertices[i+1]=pose.y+y*c-z*s
          vertices[i+2]=pose.z+y*s+z*c
          const ny=source[i+4],nz=source[i+5]
          vertices[i+4]=ny*c-nz*s
          vertices[i+5]=ny*s+nz*c
        }
      }
    }
  }
}

export const jawMotion={
  guide:jawGuide,name:'jaw',label:'Move jaw',mid:[0,1.595,-.014],yaw:-1.16,
  scale:(w,h,mobile)=>Math.min(w/.31,h*(mobile?2.52:2.78)),
  steps:[
    {from:0,at:0,text:'In side view, gold marks the jaw joint.'},
    {from:0.15,at:.25,text:'The lower jaw pivots. The skull stays still.'},
    {from:0.38,at:.5,text:'The jaw glides forward from the dotted outline.'},
    {from:0.56,at:.75,text:'The chin rises as the joints slide back.'},
    {from:1,at:1,text:'The lower jaw returns to its starting position.'}
  ]
}

// Track the near condyle in profile. Fade the marker as the
// camera turns toward the front or back of the skull.
function jawGuide(viewer){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('width','100%')
  svg.setAttribute('height','100%')
  svg.style.position='absolute'
  svg.innerHTML=`
    <g fill="none" stroke-linecap="round">
      <circle stroke="#132738" stroke-width="2.5" stroke-dasharray="2 4"/>
      <circle stroke="#182633" stroke-width="4"/>
      <circle stroke="#ffda87" stroke-width="2"/>
    </g>`
  const group=svg.firstElementChild
  const [rest,edge,ring]=group.children
  viewer.append(svg)
  return {
    remove:()=>svg.remove(),
    draw(project,scale,{progress,rot}){
      const side=rot[6]
      const opacity=Math.min(1,Math.max(0,(Math.abs(side)-.45)*4))
      group.setAttribute('opacity',opacity)
      if(!opacity)return
      const x=Math.sign(side)*.045,pose=jawPose(progress)
      const radius=Math.max(9,.012*scale)
      const start=project([x,pivotY,pivotZ]),now=project([x,pose.y,pose.z])
      for(const circle of [rest,edge,ring]){
        const [cx,cy]=circle===rest?start:now
        circle.setAttribute('cx',cx)
        circle.setAttribute('cy',cy)
        circle.setAttribute('r',radius)
      }
    }
  }
}
