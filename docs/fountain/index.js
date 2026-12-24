import * as T from '../lib/three.module.min.js'
import {mesh,box,cyl,bar,bead,plate,paint,copper,teal,steel,dark,charcoal} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {cos,PI}=Math
export function create(){
  const w=exhibit([0,0,0,9.38,3.31,.33,.54])
  const reservoir=w.detail('reservoir',[-2.38,.29,.29],[-2.43,0,0,4.97,3.16,.14,.72])
  const feed=w.detail('feed',[2.711,-.218,.096],[2.286,-.152,0,3.841,2.58,.342,-.78])
  const nib=w.detail('nib',[3.674,.147,.01],[3.221,.05,0,3.653,2.543,.36,1.11])
  const body=w.detail('grip',[.898,.061,.43],[.78,0,0,3.948,2.897,.49,.36])
  const royal=paint(0x19589e),blue=paint(0x438aff,.138,.12),gold=paint(0xffc441,.53,.221)
  function half(g,m,x,y,r,h){
    mesh(g,m,new T.CylinderGeometry(r,r,h,44,1,true,PI,PI),x,y,0).rotation.z=-PI/2
  }
  half(reservoir,royal,-2.458,0,.638,3.523)
  cyl(reservoir,blue,.39,2.972,-2.282,0,0,48,'x')
  cyl(reservoir,teal,.439,.156,-3.808,0,0,42,'x')
  cyl(reservoir,royal,.639,.417,-4.015,0,0,48,'x')
  bead(reservoir,royal,.637,-4.186,0,0,36).scale.x=.53
  cyl(reservoir,gold,.648,.093,-4.131,0,0,48,'x')
  cyl(reservoir,teal,.292,.512,-.672,0,0,42,'x')
  cyl(body,gold,.627,.308,-.343,0,0,52,'x')
  cyl(body,royal,.617,1.947,.734,0,0,52,'x',.431)
  cyl(body,gold,.499,.126,1.743,0,0,48,'x')
  for(let i=0;i<10;i++)cyl(body,teal,.526-.009*i,.037,.808+i*.085,0,0,48,'x')
  cyl(feed,charcoal,.246,1.791,2.611,-.127,0,38,'x',.071)
  for(let i=0;i<13;i++){
    const r=.407-i*.013
    const f=cyl(feed,dark,r,.064,1.877+.101*i,-.051,0,30,'x')
    f.scale.x=.731
  }
  const shape=new T.Shape()
  shape.moveTo(1.716,-.312);shape.lineTo(2.111,-.4)
  shape.lineTo(2.71,-.58);shape.quadraticCurveTo(3.361,-.191,4.43,-.021)
  shape.lineTo(4.43,.021);shape.quadraticCurveTo(3.361,.191,2.71,.58)
  shape.lineTo(2.111,.4);shape.lineTo(1.716,.312);shape.closePath()
  const blade=plate(nib,gold,shape,.072,0,.216,0,.008)
  blade.rotation.x=PI/2
  for(let s of [-1,1]){
    bar(nib,copper,.021,[1.958,.257,s*.192],[2.674,.257,s*.42])
    bar(nib,copper,.021,[2.674,.257,s*.42],[3.156,.257,s*.222])
  }
  cyl(nib,charcoal,.091,.026,2.821,.252,0,26,'y')
  box(nib,royal,1.512,.023,.037,3.61,.254,0)
  bead(nib,steel,.063,4.428,.214,0,16)
  for(let i=0;i<3;i++){
    const dot=bead(nib,blue,.043,0,0,0,12)
    w.motion.push(t=>dot.position.set(2.826+1.563*((t*.409+i/3)%1),.273,0))
  }
  w.motion.push(t=>{
    const gap=.32*(1+cos(t*.92))
    nib.position.y=gap
    feed.position.y=-gap*.553
  })
  return w
}
