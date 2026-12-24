import {group,bar,bead,paint,tau,path,metal,ink,gold,surface} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI,acos}=Math
export function create(){
  const w=exhibit([.76,0,0,9.29,6.26,.35,.52])
  const near=w.detail('near',[1.09,.12,0],[.56,0,0,4.9,4.7,.41,.45])
  const far=w.detail('far',[-3.22,.12,0],[-2.6,0,0,4.64,4.61,-.48,.48])
  const coast=w.detail('coast',[-1,.06,1.98],[-1,0,0,5.88,5.97,.07,1.27])
  bead(near,metal(0xced2dc),.682,4.33,0,0,34)
  for(let j=0;j<14;j++){
    const a=2.4*j,b=acos((j+.5)/7-1)
    bead(near,metal(0x9e9ea8),.118,4.33+.58*cos(a)*sin(b),.58*cos(b),.58*sin(a)*sin(b),12)
  }
  bead(coast,paint(0x15599c,.19,.47),1.63,-1,0,0,40)
  for(const [p,sgn] of [[near,1],[far,-1]]){
    const pos=(u,v)=>[-1+2.37*sgn*cos(v*PI/2),1.75*sin(v*PI/2)*sin(tau*u),1.75*sin(v*PI/2)*cos(tau*u)]
    surface(p,ink(0x3feaff,.215),pos,44,18)
    for(let j=0;j<12;j++)path(p,ink(0x51e6fa,.6),v=>pos(j/12,v),.013,28)
    bar(p,ink(gold),.025,[-1+sgn*1.65,0,0],[-1+sgn*2.47,0,0])
  }
  const globe=group(coast,null,-1,0,0)
  for(let i=0;i<5;i++)path(globe,ink(0x76bcf0),u=>[1.637*cos(tau*u)*cos(i*PI/5),1.637*sin(tau*u),1.637*cos(tau*u)*sin(i*PI/5)],.011,52,true)
  bead(globe,ink(0xffb528),.133,1.65,0,0,18)
  w.motion.push(t=>{
    globe.rotation.y=t*.61
    coast.userData.anchor=[-1+1.65*cos(.61*t),0,-1.65*sin(.61*t)]
  })
  return w
}
