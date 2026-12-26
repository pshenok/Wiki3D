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
      const opening=(1-Math.cos(progress*2*Math.PI))/2
      const angle=.36*opening,c=Math.cos(angle),s=Math.sin(angle)
      const glide=opening*opening
      for(const {source,vertices,mask} of groups){
        if(opening===0){vertices.set(source);continue}
        for(let i=0;i<source.length;i+=7){
          if(!mask[i/7])continue
          const y=source[i+1]-1.578,z=source[i+2]+.007
          vertices[i+1]=1.578+y*c-z*s-.004*glide
          vertices[i+2]=-.007+y*s+z*c+.009*glide
          const ny=source[i+4],nz=source[i+5]
          vertices[i+4]=ny*c-nz*s
          vertices[i+5]=ny*s+nz*c
        }
      }
    }
  }
}

export const jawMotion={
  name:'jaw',label:'Move jaw',mid:[0,1.595,-.014],yaw:-1.16,
  scale:(w,h,mobile)=>Math.min(w/.31,h*(mobile?2.52:2.78)),
  next:progress=>[.25,.5,.75,1].find(p=>p>progress)??0,
  caption:progress=>progress===0?'Watch the lower jaw in teal. The skull stays still.':
    progress<.38?'As the mouth opens, the lower jaw pivots at both joints.':
    progress<=.55?'For a wider opening, both joints also glide forward.':
    progress<1?'As the mouth closes, the chin rises and the joints slide back.':
    'The lower jaw is back at its starting position.'
}
