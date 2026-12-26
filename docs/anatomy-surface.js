// Only meshes checked for consistent face winding at each level.
const levels={stomach:2,kidneys:2,spleen:2,bladder:2,gallbladder:2,esophagus:2,
  trachea:2,bronchi:2,aorta:2,
  colon:1,small:1,brain:1,cerebellum:1,lungs:1,diaphragm:1}
const guarded=new Set(['brain','lungs','cerebellum','diaphragm','esophagus','trachea','bronchi','aorta','heartAttachment','veins'])

export function rounds(part){
  // Refine the large vessels only in the isolated heart. Keep the fine
  // coronary branches at source resolution to preserve their separation.
  if(part?.surfaceKey==='heart'){
    if(part.name==='arch'||part.name==='vena_cava_superior')return 2
    return 0
  }
  // The brainstem has nearly degenerate faces at the source precision.
  return part && part.name!=='brainstem' ? levels[part.key] : 0
}

// Interpolate a display surface for the coarser, rounded organ meshes.
// All original vertices stay fixed. An edge gets one shared midpoint, so
// adjacent triangles meet even when they traverse the edge in reverse.
export function subdivide({vertices:v,indices:ids,key},limit=.0005){
  const count=v.length/7
  // At most three new vertices per face. The brain exceeds 16-bit indices.
  const capacity=count+ids.length
  const out=new Float32Array(capacity*7)
  out.set(v)
  const Index=capacity>65535?Uint32Array:Uint16Array
  const indices=new Index(ids.length*4)
  // A short altitude matters more than edge length on narrow triangles in
  // the folds. Bound displacements on both sides of every shared edge.
  const clearance=guarded.has(key)?new Float32Array(count).fill(limit):null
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
    const key=Math.min(a,b)*count+Math.max(a,b)
    if(edges.has(key))return edges.get(key)
    const index=next++,k=index*7
    edges.set(key,index)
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
  for(let i=0;i<ids.length;i+=3){
    const a=ids[i],b=ids[i+1],c=ids[i+2]
    const ab=midpoint(a,b),bc=midpoint(b,c),ca=midpoint(c,a)
    indices.set([a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca],4*i)
  }
  return {key,vertices:out.slice(0,next*7),indices}
}
