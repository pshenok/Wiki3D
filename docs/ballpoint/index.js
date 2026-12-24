import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {group,mesh,box,bead,plate,circle,paint,steel,dark,light,brass} from '../gears/parts.js'

export function create(){
  const w=exhibit([0,1.22,0,4.74,6.17,.39,.19])
  const b=w.detail('ball',[0,-.46,.849],[0,-.3,0,3.05,2.919,-.21,-.36])
  const s=w.detail('socket',[1.097,.02,.15],[0,0,0,3.69,3.07,.482,.27])
  const i=w.detail('ink',[0,2.235,.04],[0,2.18,0,3.95,3.934,.19,.287])
  const spin=group(b)
  bead(spin,steel,1,0,0,0,44)
  circle(5,.776,(x,y)=>bead(spin,brass,.078,x,y,.634))
  const section=(p,m,list)=>{
    const points=list.concat([list[0]]).map(([x,y])=>new T.Vector2(x,y))
    mesh(p,m,new T.LatheGeometry(points,54,Math.PI/2,Math.PI))
    const sh=new T.Shape(list.map(([x,y])=>new T.Vector2(x,y)))
    for(let j of [-1,1])plate(p,m,sh,.027,0,0,0,0).scale.x=j
  }
  section(s,brass,[[.814,-.689],[1,-.366],[1.069,0],[.987,.41],[.776,.769],[.304,1.034],[.304,2.09],[1.41,2.09],[1.19,-.488],[1.041,-.689]])
  section(i,dark,[[1.427,1.947],[1.873,2.495],[1.873,3.924],[1.408,3.924],[1.408,2.563],[.31,2.302],[.31,2.094],[1.406,2.094]])
  section(i,paint(0x107bcc),[[0,1.033],[.285,1.033],[.285,2.302],[1.39,2.58],[1.39,3.791],[0,3.791]])
  box(w.root,light,4.034,.078,2.55,0,-1.053,0)
  box(w.root,paint(0x107bcc),2,.014,.148,-1,-1.008,0)
  w.motion.push(t=>spin.rotation.z=-1.198*t)
  w.update(0)
  return w
}
