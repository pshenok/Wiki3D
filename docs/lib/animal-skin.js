import * as T from './three.module.min.js'

// Store pigmentation on the surface so it follows the mesh in both renderers.
export function tint(mesh,sample,roughness=.78){
  const p=mesh.geometry.attributes.position
  const colors=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
    sample(p.getX(i),p.getY(i),p.getZ(i),i).toArray(colors,3*i)
  }
  mesh.geometry.setAttribute('color',new T.BufferAttribute(colors,3))
  mesh.material=new T.MeshStandardMaterial({vertexColors:true,roughness,side:T.DoubleSide})
  mesh.material.userData.literalRGB=true
  return mesh
}

export function blend(a,b,t){
  return a.clone().lerp(b,Math.min(1,Math.max(0,t)))
}
