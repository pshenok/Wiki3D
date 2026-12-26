// A depth-only pass supplies nearby surfaces for contact shadows. Geometry,
// camera and heartbeat are identical to the color pass. No depth readback.
export function contacts(gl){
  const fb=gl.createFramebuffer(),depth=gl.createTexture()
  let width=0,height=0,ready=false
  gl.bindTexture(gl.TEXTURE_2D,depth)
  for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D,param,gl.NEAREST)
  for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE)
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0)
  gl.drawBuffers([gl.NONE])
  gl.readBuffer(gl.NONE)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  return (w,h,render)=>{
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
    if(w!==width||h!==height){
      width=w;height=h
      gl.bindTexture(gl.TEXTURE_2D,depth)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
      ready=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE
    }
    gl.bindTexture(gl.TEXTURE_2D,null)
    if(ready){
      gl.clear(gl.DEPTH_BUFFER_BIT)
      render()
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.bindTexture(gl.TEXTURE_2D,depth)
    return ready
  }
}

// The texture contains only seeded noise. Anatomical shapes always come
// from the original meshes. Mip levels suppress grain at overview scale.
export function grainVolume(){
  const size=64,voxels=new Uint8Array(size**3)
  let seed=573
  for(let i=0;i<voxels.length;i++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    voxels[i]=seed>>>24
  }
  return voxels
}

export function texture(gl){
  const voxels=grainVolume(),size=64
  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(gl.TEXTURE_3D,gl.createTexture())
  gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,size,size,size,0,gl.RED,gl.UNSIGNED_BYTE,voxels)
  gl.generateMipmap(gl.TEXTURE_3D)
  gl.activeTexture(gl.TEXTURE0)
}

export function tissue(d){
  if(d.group==='skeleton')return 1
  if(d.group==='muscles'||d.key==='diaphragm')return 2
  if(d.key==='lungs')return 3
  if(d.key==='brain'||d.key==='cerebellum')return 4
  if(d.name==='coronary_arteries')return 5
  if(d.group==='vessels')return 6
  if(d.key==='heart')return 7
  return 0
}

// The isolated arch has two cut rings on each side of a narrow gap.
// Project the cut edges onto one shared plane in the decoded display mesh.
// Limit this to the seam, keeping the original data and indices intact.
export function smoothArch(vertices){
  const plane=1.359
  for(let i=0;i<vertices.length;i+=7){
    const dy=vertices[i+1]-plane
    if(Math.abs(dy)>.0015)continue
    const front=vertices[i+2]>0
    const x=vertices[i]-(front?.006:.024)
    const z=vertices[i+2]-(front?.0245:-.039)
    const length=Math.hypot(x,z)
    if(length<.007||length>.016)continue
    vertices[i+1]=plane
    vertices.set([x/length,0,z/length],i+3)
  }
}
