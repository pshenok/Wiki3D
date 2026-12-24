import * as T from '../lib/three.module.min.js'
import {group,mesh,box,cyl,bar,paint,brass,copper,teal,steel,light,dark,charcoal} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI,max}=Math
export function create(){
  const w=exhibit([0,1.92,0,7.92,6.48,.39,.474])
  const key=w.detail('key',[-.313,.862,2.096],[0,.813,1.721,5.707,3.24,.413,.857])
  const barset=w.detail('typebar',[0,1.3,0],[0,1.574,-.347,3.673,3.637,.81,.316])
  const ribbon=w.detail('ribbon',[1.348,1.941,-.529],[0,1.928,-.638,5.449,3.481,.409,.339])
  const drum=w.detail('platen',[-2.564,2.02,-1.344],[0,2.174,-1.363,6.919,4.277,.627,.563])
  const red=paint(0xe13f47),ivory=paint(0xf3efcc,.079,.618)
  box(w.root,dark,5.67,.399,5.115,0,.19,0)
  box(w.root,teal,5.659,.47,2.328,0,.608,-1.346)
  for(let s of [-1,1]){
    box(w.root,teal,.201,.476,4.71,2.731*s,.532,0)
    box(w.root,teal,.354,1.48,1.33,2.581*s,1.289,-1.484)
    cyl(drum,steel,.161,1.24,2.792*s,2.063,-1.36,28,'x')
    cyl(drum,dark,.397,.364,3.257*s,2.063,-1.36,24,'x')
    cyl(drum,brass,.339,.064,3.436*s,2.063,-1.36,32,'x')
    cyl(ribbon,dark,.441,.68,2.108*s,1.634,-.505,32,'y')
    for(let y of [1.264,2.021])cyl(ribbon,steel,.494,.091,2.108*s,y,-.505,32,'y')
    cyl(ribbon,copper,.16,.141,2.108*s,2.094,-.505,16,'y')
    bar(ribbon,dark,.043,[1.561*s,.768,-.59],[1.561*s,2.082,-.59])
  }
  cyl(drum,charcoal,.655,4.978,0,2.063,-1.36,56,'x')
  box(drum,ivory,3.939,2.141,.026,0,3.003,-2.024)
  mesh(drum,ivory,new T.CylinderGeometry(.675,.675,3.94,48,1,true,-PI/2,1.56*PI),0,2.063,-1.36).rotation.z=PI/2
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)box(drum,steel,.65-.108*((i+j)%3),.044,.018,.804*(j-1.5),3.691-.182*i,-2.001)
  box(ribbon,charcoal,4.188,.16,.031,0,2.053,-.639)
  box(ribbon,red,4.188,.108,.033,0,1.924,-.639)
  const press=group(key)
  for(let i=0;i<3;i++)for(let j=0;j<10;j++){
    const g=i===0&&j===4?press:key
    const x=.487*(j-4.5)+.071*i,y=.824+i*.091,z=2.001-i*.47
    cyl(g,steel,.054,y-.35,x,(y+.35)/2,z,9,'y')
    cyl(g,brass,.21,.121,x,y,z,23,'y')
    cyl(g,g===press?red:charcoal,.181,.051,x,y+.077,z,23,'y')
    box(g,ivory,.088,.021,.034,x,y+.108,z)
  }
  box(key,ivory,2.814,.18,.231,0,.579,2.358)
  const swing=group(barset,null,0,.94,-.496)
  cyl(barset,brass,.126,1.924,0,.94,-.496,24,'x')
  box(swing,copper,.089,.986,.121,0,.52,0)
  box(swing,light,.236,.283,.206,0,1.059,0)
  box(swing,dark,.131,.166,.036,0,1.059,-.112)
  w.motion.push(t=>{
    const u=max(0,cos(3.69*t))**4
    press.position.y=-u*.174
    swing.rotation.x=1.263*(1-u)
    barset.userData.anchor=[0,.94+1.059*cos(swing.rotation.x),-.496+1.059*sin(swing.rotation.x)]
  })
  return w
}
