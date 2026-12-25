// Only meshes checked for consistent face winding at each level.
export const rounds={stomach:2,kidneys:2,spleen:2,bladder:2,gallbladder:2,colon:1,small:1}

// Interpolate a display surface for the coarser, rounded organ meshes.
// All original vertices stay fixed. An edge gets one shared midpoint, so
// adjacent triangles meet even when they traverse the edge in reverse.
export function subdivide({vertices:v,indices:ids},limit=.0005){
  const count=v.length/7
  // A triangle adds at most three vertices. Keep 16-bit element indices.
  if(count+ids.length>65535)throw new RangeError('Surface exceeds the index budget')
  const out=new Float32Array((count+ids.length)*7)
  out.set(v)
  const indices=new Uint16Array(ids.length*4)
  const edges=new Map()
  let next=count
  function midpoint(a,b){
    const key=Math.min(a,b)*65536+Math.max(a,b)
    if(edges.has(key))return edges.get(key)
    const index=next++,k=index*7
    edges.set(key,index)
    a*=7;b*=7
    const dx=v[b]-v[a],dy=v[b+1]-v[a+1],dz=v[b+2]-v[a+2]
    const x=v[a+3]+v[b+3],y=v[a+4]+v[b+4],z=v[a+5]+v[b+5]
    const norm=Math.hypot(x,y,z)
    const length=Math.hypot(dx,dy,dz)
    // Approximate a Hermite midpoint along the averaged normal.
    // Limit the bend near folds and on very short edges.
    const bend=(dx*(v[b+3]-v[a+3])+dy*(v[b+4]-v[a+4])+dz*(v[b+5]-v[a+5]))/8
    const cap=Math.min(limit,.085*length)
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
  return {vertices:out.subarray(0,next*7),indices}
}
