import {globe} from '../jupiter/index.js'
import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {paint,mesh} from '../gears/parts.js'
export function create(){
  const w=exhibit([0,0,0,4.94,4.94,.18,.32])
  const crust=w.detail('ice',[-1.59,.3,1.52],[-1.43,.31,1.43,3.43,3.43,-.59,.39])
  const sea=w.detail('ocean',[0,-1.68,.93],[0,-1.68,.93,3.16,2.43,.77,-.49])
  const rock=w.detail('rock',[.97,.19,.95],[0,0,0,4.45,4.45,.87,.21])
  const {sin,cos,PI}=Math
  const frost=paint(0xbce8ff,.066),water=paint(0x197cbe,.16)
  // Remove the quadrant facing +X and +Z from each concentric shell.
  for(const [g,r,inner,m] of [[crust,2.23,2.02,frost],[sea,2.02,1.62,water]]){
    mesh(g,m,new T.SphereGeometry(r,81,48,PI,1.5*PI))
    const cut=(rotation)=>{
      mesh(g,m,new T.RingGeometry(inner,r,80,1,-PI/2,PI)).rotation.y=rotation
    }
    cut(0)
    const plane=mesh(g,m,new T.RingGeometry(inner,r,80,1,PI/2,PI))
    plane.rotation.y=PI/2
  }
  globe(rock,1.62,(x,y,z)=>[new T.Color(0x8e5342).lerp(new T.Color(0xe9b470),.5+.21*cos(25*x+9*z)+.18*sin(23*y))])
  const sand=paint(0xbf7145)
  for(let i=0;i<24;i++){
    const points=Array.from({length:32},(_,j)=>{
      const a=-.014-j*.096,b=1.1*sin(i*2.41+j*.042)+.021*sin(i+j)
      return new T.Vector3(sin(a)*cos(b),sin(b),cos(a)*cos(b)).multiplyScalar(2.237)
    })
    mesh(crust,sand,new T.TubeGeometry(new T.CatmullRomCurve3(points),53,i%4?.011:.022,5))
  }
  w.motion.push((t,id)=>w.root.rotation.y=id?0:.27*sin(.412*t))
  return w
}
