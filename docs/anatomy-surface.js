// Only meshes checked for consistent face winding at each level.
const limbBones=new Set(['patella','hands','feet','forearm','shin','femur','humerus','clavicle','scapula'])
const levels={uterus:1,tubes:1,ovaries:2,prostate:2,
  stomach:2,kidneys:2,spleen:2,bladder:2,gallbladder:2,esophagus:2,
  trachea:2,bronchi:2,aorta:2,pancreas:2,liver:1,
  colon:1,small:1,brain:1,cerebellum:1,lungs:1,diaphragm:1}
const guarded=new Set([...limbBones,'uterus','tubes','ovaries','prostate','brain','lungs','cerebellum','diaphragm','esophagus','trachea','bronchi','aorta','heartAttachment','veins','heart','liver','pancreas'])

export function rounds(part,view){
  // Refine opaque lungs when a 25 cm span fills the viewport height.
  // Keep the translucent airway cutaway and moving breaths lightweight.
  if(part?.surfaceKey==='breathing'&&part.key==='lungs'){
    return !part.cutaway&&!view?.breathing&&view?.extent?.[1]>=8?1:0
  }
  if(part?.surfaceKey==='airways'&&part.cutaway)return 0
  // Refine the wall and large vessels in the isolated heart. Keep the
  // coronary branches at source resolution to preserve their separation.
  if(part?.surfaceKey==='heart'){
    if(part.name==='arch'||part.name==='vena_cava_superior')return 2
    return part.name==='heart'?1:0
  }
  if(part?.key==='ureter')return part.surfaceKey==='urinary'?1:0
  // Only refine the isolated hip bones. Keep translucent pelvic
  // landmarks at source resolution in organ comparisons.
  if(part?.key==='pelvis')return part.surfaceKey?0:1
  if(part?.surfaceKey==='spine'||part?.key==='ribs')return 1
  if(part?.surfaceKey==='veins'&&part.name.startsWith('vena_cava_'))return 2
  if(part?.key==='mandible')return part.cutaway?0:2
  if(limbBones.has(part?.key))return 1
  return part ? levels[part.key] : 0
}

// Leave short edges intact where midpoint rounding can invert a face.
// Use the mesh name because the brain and brainstem share one article.
// Lengths are in model metres. Both faces sharing an edge use the same cut.
const minLength={uterus:.002,heart:.004,liver:.004,pancreas:.001,brainstem:.002}
export function splitEdge(name,v,a,b){
  // A nearly collinear triangle in the female cerebellum has three
  // submillimetre edges. Keep them intact on both adjoining faces.
  const min=name==='female-cerebellum'?.001:minLength[name]
  if(!min)return true
  a*=7;b*=7
  return Math.hypot(v[a]-v[b],v[a+1]-v[b+1],v[a+2]-v[b+2])>min
}

// Interpolate a display surface for the coarser, rounded organ meshes.
// All original vertices stay fixed. Each split edge gets one midpoint, so
// adjacent triangles meet even when they traverse the edge in reverse.
export function subdivide({vertices:v,indices:ids,key,name=key,surfaceKey},limit=.0005){
  // Keep the narrow tube wall within 0.1 mm of the source edges.
  if(key==='ureter')limit=Math.min(limit,.0001)
  // Preserve the hip sockets, thin ribs and gaps between vertebrae.
  const trunkBone=key==='spine'||key==='ribs'||key==='pelvis'
  if(trunkBone)limit=Math.min(limit,.00025)
  // Limit rounding to a quarter millimetre on the limb and shoulder bones.
  if(limbBones.has(key))limit=Math.min(limit,.00025)
  // Keep the thin tube walls and the fringes at the opening close to the source.
  if(key==='tubes')limit=Math.min(limit,.00005)
  if(key==='uterus')limit=Math.min(limit,.0001)
  const count=v.length/7
  // At most three new vertices per face. The brain exceeds 16-bit indices.
  const capacity=count+ids.length
  const out=new Float32Array(capacity*7)
  out.set(v)
  const Index=capacity>65535?Uint32Array:Uint16Array
  const indices=new Index(ids.length*4)
  // A short altitude matters more than edge length on narrow triangles in
  // the folds. Bound displacements on both sides of every shared edge.
  const clearance=(surfaceKey==='female-intestines'||key==='mandible'||key==='patella'||trunkBone||key==='ureter'||guarded.has(key))?new Float32Array(count).fill(limit):null
  if(clearance)for(let i=0;i<ids.length;i+=3){
    const a=ids[i]*7,b=ids[i+1]*7,c=ids[i+2]*7
    const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
    const u=v[c]-v[a],t=v[c+1]-v[a+1],w=v[c+2]-v[a+2]
    const longest=Math.max(x*x+y*y+z*z,u*u+t*t+w*w,(x-u)**2+(y-t)**2+(z-w)**2)
    const altitude=longest?Math.sqrt(((y*w-z*t)**2+(z*u-x*w)**2+(x*t-y*u)**2)/longest):0
    for(let j=i;j<i+3;j++)clearance[ids[j]]=Math.min(clearance[ids[j]],.16*altitude)
  }
  const edges=new Map()
  let next=count
  function midpoint(a,b){
    if(!splitEdge(name,v,a,b))return -1
    const edge=Math.min(a,b)*count+Math.max(a,b)
    if(edges.has(edge))return edges.get(edge)
    const index=next++,k=index*7
    edges.set(edge,index)
    const maxOffset=clearance?Math.min(clearance[a],clearance[b]):limit
    a*=7;b*=7
    const dx=v[b]-v[a],dy=v[b+1]-v[a+1],dz=v[b+2]-v[a+2]
    const x=v[a+3]+v[b+3],y=v[a+4]+v[b+4],z=v[a+5]+v[b+5]
    const norm=Math.hypot(x,y,z)
    // Approximate a Hermite midpoint along the averaged normal.
    // Limit the bend near folds and on very short edges.
    const bend=(dx*(v[b+3]-v[a+3])+dy*(v[b+4]-v[a+4])+dz*(v[b+5]-v[a+5]))/8
    const cap=Math.min(maxOffset,.085*Math.hypot(dx,dy,dz))
    const offset=Math.max(-cap,Math.min(cap,bend))*Math.max(0,Math.min(1,(norm-1.5)*4))
    for(let i=0;i<3;i++){
      const n=norm>.001?(v[a+3+i]+v[b+3+i])/norm:v[a+3+i]
      out[k+i]=(v[a+i]+v[b+i])*.5+n*offset
      out[k+3+i]=n
    }
    out[k+6]=(v[a+6]+v[b+6])*.5
    return index
  }
  let write=0
  function emit(face){
    indices.set(face,write)
    write+=face.length
  }
  // Rotate the triangle so the unsplit edge runs from a to b.
  function partial(a,b,c,bc,ca){
    if(bc<0&&ca<0)emit([a,b,c])
    else if(ca<0)emit([a,b,bc,a,bc,c])
    else if(bc<0)emit([b,c,ca,b,ca,a])
    else emit([bc,c,ca,a,b,bc,a,bc,ca])
  }
  for(let i=0;i<ids.length;i+=3){
    const a=ids[i],b=ids[i+1],c=ids[i+2]
    const ab=midpoint(a,b),bc=midpoint(b,c),ca=midpoint(c,a)
    if(ab<0)partial(a,b,c,bc,ca)
    else if(bc<0)partial(b,c,a,ca,ab)
    else if(ca<0)partial(c,a,b,ab,bc)
    else emit([a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca])
  }
  return {key,name,vertices:out.slice(0,next*7),indices:write===indices.length?indices:indices.slice(0,write)}
}

// The two cerebellum meshes require different edge thresholds.
export function femaleBrainSurface(part){
  if(part.name!=='cerebellum')return subdivide(part)
  const result=subdivide({...part,name:'female-cerebellum'})
  result.name=part.name
  return result
}
