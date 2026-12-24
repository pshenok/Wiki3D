import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {box,cyl,bar,bead,plate,paint,steel,dark,brass} from '../gears/parts.js'
import {path} from '../lib/forms.js'

export function create(){
  const w=exhibit([0,1.22,0,7.23,4.43,-.52,.43])
  const s=w.detail('sole',[-1.43,.09,.77],[0,.14,0,6.98,3.17,.19,-.91])
  const b=w.detail('iron',[.17,1.09,.59],[.03,1.14,0,3.74,3.77,-.61,.25])
  const f=w.detail('frog',[1,.49,.614],[.699,.884,0,3.57,3.46,.61,.31])
  const wood=paint(0xa84624,.13),blue=paint(0x1778be)
  for(const [x,l] of [[-2,2.6],[1.47,3.66]]){
    box(s,steel,l,.138,1.83,x,.069,0)
    box(s,dark,l,.216,1.83,x,.246,0)
  }
  for(const z of [-.853,.853])box(s,dark,6.6,.48,.118,0,.432,z)
  cyl(s,brass,.37,.25,-2.2,.461,0,28,'y',.302)
  bead(s,wood,.472,-2.2,.944,0,28).scale.y=1.24
  cyl(s,brass,.111,.093,-2.2,1.529,0,24,'y')
  path(s,wood,u=>[2.381-.257*Math.sin(u*5),.453+1.87*u,0],.225,38)
  bar(s,wood,.247,[1.881,.45,0],[2.851,.45,0])
  bar(s,wood,.203,[2.256,2.191,0],[2.976,2.406,0])
  const wedge=new T.Shape()
  wedge.moveTo(.079,.353).lineTo(1.489,.353).lineTo(1.489,1.805).closePath()
  plate(f,blue,wedge,1.274)
  box(b,steel,.163,3.34,1.438,.675,1.115,0).rotation.z=-Math.PI/4
  box(f,brass,.149,1.89,1.22,.362,1.043,0).rotation.z=-Math.PI/4
  bar(f,dark,.157,[.524,1.259,0],[.232,1.551,0],24)
  for(let i=-4;i<=4;i++)path(b,paint(0xffcb75,.08),u=>{
    const r=.663-.403*u,a=6.55*u
    return [-1.154+r*Math.cos(a),.52+r*Math.sin(a),i*.128]
  },.069,46)
  w.motion.push(t=>w.root.rotation.y=.2*Math.sin(t*.88))
  w.update(0)
  return w
}
