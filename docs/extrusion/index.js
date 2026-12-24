import {exhibit} from '../lib/exhibit.js'
import {group,box,cyl,annulus,tau,steel,dark,teal,brass,copper} from '../gears/parts.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,0,0,9.12,4.67,0.58,0.34])
  const a=w.detail('ram',[-3,0,0],[-3,0,0,4,4,0.51,0.38])
  const b=w.detail('billet',[-1,.42,.28],[-1,.42,.28,4.58,4.58,0.51,0.38])
  const c=w.detail('die',[.81,0,.55],[.81,0,.55,4.34,4.34,.92,0.38])
  for(let i=0;i<19;i++){
    const q=PI*(.51+i/18)
    box(b,teal,3.48,.181,.29,-1.14,1.06*cos(q),1.06*sin(q)).rotation.x=q
  }
  for(const z of [-1,1]){
    box(b,dark,3.86,.36,.39,-1.13,-1.22,.83*z)
    box(b,steel,3.52,.14,.28,-1.13,1.058*z,0)
  }
  cyl(a,steel,.53,2.24,-1.14,0,0,40,'x')
  cyl(a,dark,.898,.31,-.155,0,0,48,'x')
  const metalIn=cyl(b,copper,.9,1,0,0,0,48,'x')
  const metalOut=cyl(c,brass,.45,1,0,0,0,48,'x')
  const die=group(c,null,.86,0,0)
  die.rotation.y=PI/2
  annulus(die,steel,.453,1.29,.5)
  for(let j=0;j<8;j++)cyl(die,dark,.096,.17,1.069*cos(j*tau/8),1.069*sin(j*tau/8),.29,6)
  w.motion.push(t=>{
    const travel=.939*(t%4)/4
    const x=-2.39+travel
    a.position.x=x
    a.userData.anchor=[-.74,0,.31]
    metalIn.position.x=(x+.61)/2
    metalIn.scale.y=.61-x
    metalOut.scale.y=.65+4*travel
    metalOut.position.x=.61+metalOut.scale.y/2
  })
  return w
}
