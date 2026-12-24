// Geometry helpers shared by Wiki3D's mechanical exhibits.
import * as T from '../lib/three.module.min.js'
export const tau=2*Math.PI
export const paint=(color, metalness=.48, roughness=.32)=>new T.MeshStandardMaterial({color,metalness,roughness})
export const steel=paint(0xb8d0e5,.68,.25), light=paint(0xe5edf7,.42,.27)
export const dark=paint(0x243854), charcoal=paint(0x122038), teal=paint(0x17babb,.37)
export const brass=paint(0xffad37,.47), copper=paint(0xe67a37,.56,.26)

export function group(parent,anchor,x=0,y=0,z=0){
  const g=new T.Group()
  if(anchor)g.userData.anchor=anchor
  parent.add(g)
  g.position.set(x,y,z)
  return g
}

export function mesh(parent,mat,geometry,x=0,y=0,z=0){
  const obj=new T.Mesh(geometry,mat)
  parent.add(obj)
  obj.position.set(x,y,z)
  return obj
}

export function box(p,m,w,h,d,...at){
  return mesh(p,m,new T.BoxGeometry(w,h,d),...at)
}

// Straight cylinders default to the shaft axis Z.
export function cyl(p,m,r,d,x=0,y=0,z=0,n=40,axis='z',top=r){
  const obj=mesh(p,m,new T.CylinderGeometry(top,r,d,n),x,y,z)
  if(axis==='z')obj.rotation.x=Math.PI/2
  if(axis==='x')obj.rotation.z=-Math.PI/2
  return obj
}

export function bar(p,m,r,a,b,n=12){
  const first=new T.Vector3(...a), second=new T.Vector3(...b)
  const mid=first.clone().lerp(second,.5)
  const obj=cyl(p,m,r,first.distanceTo(second),mid.x,mid.y,mid.z,n,'y')
  obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),second.sub(first).normalize())
  return obj
}

export function bead(p,m,r,x=0,y=0,z=0,n=16){
  return mesh(p,m,new T.SphereGeometry(r,n,n/2),x,y,z)
}

export function trim(p,m,r,gauge,x=0,y=0,z=0,n=48){
  return mesh(p,m,new T.TorusGeometry(r,gauge,6,n),x,y,z)
}

export function plate(p,m,s,d,x=0,y=0,z=0,b=.016,bevelOffset=0){
  const geom=new T.ExtrudeGeometry(s,{
    depth:d-2*b,curveSegments:24,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1,bevelOffset
  })
  return mesh(p,m,geom,x,y,z-d/2+b)
}

export function annulus(p,m,inner,outer,d,z=0,b=.016){
  const shape=new T.Shape()
  shape.absarc(0,0,outer,0,tau,false)
  const hole=new T.Path()
  hole.absarc(0,0,inner,0,tau,true)
  shape.holes.push(hole)
  return plate(p,m,shape,d,0,0,z,b)
}

// Sample a 20° involute flank down to the base circle, then relieve the root.
// An internal gear exchanges the tip and root directions.
export function gear(p,m,count,module,depth,boundary,internal=false){
  const s=new T.Shape(),hole=new T.Path()
  const rim=internal?s:hole, profile=internal?hole:s
  rim.absarc(0,0,boundary,0,tau,!internal)
  const r=count*module/2
  const pressure=Math.PI/9,base=r*Math.cos(pressure)
  const involute=a=>Math.tan(a)-a
  const flank=[-1.2,-.72,-.5,-.28,0,.36,.65,.91].map(height=>{
    const radius=r+(internal?-1:1)*module*height
    const angle=Math.acos(Math.min(1,base/radius))
    const delta=(involute(pressure)-involute(angle))*count/tau
    const relief=internal?0:.025*Math.max(0,-height-.5)
    return [.246+(internal?-1:1)*delta+relief,height]
  })
  const samples=[[-.5,-1.2],...flank.map(([x,y])=>[-x,y]),...flank.reverse()]
  for(let i=0;i<count;i++)for(const [offset,height] of samples){
    const radius=r+(internal?-1:1)*module*height
    const a=(i+offset)*tau/count*(internal?-1:1)
    const x=radius*Math.cos(a),y=radius*Math.sin(a)
    if(i===0&&offset===-.5)profile.moveTo(x,y)
    else profile.lineTo(x,y)
  }
  profile.closePath()
  s.holes.push(hole)
  return plate(p,m,s,depth,0,0,0,module*.056,-module*.056)
}

export function circle(count,radius,callback,offset=0){
  for(let i=0;i<count;i++){
    const a=offset+i*tau/count
    callback(radius*Math.cos(a),radius*Math.sin(a),a,i)
  }
}
