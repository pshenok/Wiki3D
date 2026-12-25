import {T,mesh} from './forms.js'

// One continuous tube with rings perpendicular to the local tangent.
// Samples run from right to left, matching CylinderGeometry's vertex order.
export function waveTube(parent,material,length,r,steps,maxHeight){
  const sides=8
  const geometry=new T.CylinderGeometry(r,r,length,sides,steps,true)
  const tube=mesh(parent,material,geometry)
  const {position,normal}=geometry.attributes
  const rings=Array.from({length:steps+1},(_,i)=>({x:length*(.5-i/steps),y:0,slope:0}))
  const radial=Array.from({length:sides+1},(_,j)=>[normal.getX(j),normal.getZ(j)])
  geometry.boundingSphere=new T.Sphere(new T.Vector3(),Math.hypot(length/2,maxHeight)+r)
  function bend(amplitude=1){
    let i=0
    for(const ring of rings){
      const y=amplitude*ring.y,m=amplitude*ring.slope,k=1/Math.sqrt(1+m*m)
      for(const [a,z] of radial){
        const nx=m*k*a,ny=-k*a
        normal.setXYZ(i,nx,ny,z)
        position.setXYZ(i++,ring.x+r*nx,y+r*ny,r*z)
      }
    }
    position.needsUpdate=normal.needsUpdate=true
    geometry.boundingBox=null
  }
  return {tube,rings,bend}
}
