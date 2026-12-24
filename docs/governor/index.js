import {group,box,cyl,bead,trim,brass,copper,teal,steel,light,dark,tau} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,.18,0,4.93,5.65,.23,.24])
  const shaft=w.detail('shaft',[0,2.37,0],[0,1.29,0,4.03,3.61,.58,.31])
  const fly=w.detail('balls',[1.36,.94,0],[0,1.1,0,5.07,3.65,.14,.06])
  const sleeve=w.detail('sleeve',[0,0,.29],[0,-.04,0,3.96,3.48,.56,.29])
  const fixture=w.root
  cyl(fixture,dark,1.38,.23,0,-2.12,0,64,'y')
  cyl(fixture,copper,1.25,.09,0,-1.97,0,64,'y')
  cyl(fixture,teal,.66,.5,0,-1.69,0,48,'y',.55)
  cyl(fixture,steel,.47,.15,0,-1.37,0,48,'y')
  for(let i=0;i<8;i++)cyl(fixture,light,.105,.084,.982*cos(tau*i/8),-1.898,.982*sin(tau*i/8),6,'y')
  cyl(shaft,steel,.117,3.99,0,.52,0,36,'y')
  cyl(shaft,brass,.259,.274,0,2.265,0,36,'y')
  bead(shaft,copper,.192,0,2.53,0,22)
  for(const j of [-1,1]){
    box(shaft,brass,.66,.188,.067,0,2.25,j*.107)
    box(sleeve,teal,.66,.197,.064,0,0,j*.107)
    cyl(sleeve,brass,.367,.083,0,-.22+j*.131,0,36,'y')
  }
  cyl(sleeve,teal,.261,.42,0,-.203,0,36,'y')
  const L=1.56
  for(const s of [-1,1]){
    const arm=group(fly,null,s*.242,2.25,0)
    box(arm,brass,.152,L,.133,0,-L/2,0)
    cyl(arm,steel,.126,.326)
    bead(arm,copper,.348,0,-L,0,36)
    trim(arm,brass,.344,.021,0,-L,0).rotation.x=PI/2
    const rod=group(sleeve,null,s*.242,0,0)
    box(rod,light,.124,L,.119,0,L/2,0)
    cyl(rod,steel,.108,.337)
    w.motion.push(t=>{
      const a=.66+.34*sin(t*1.17)
      arm.rotation.z=s*a
      rod.rotation.z=-s*a
      sleeve.position.y=2.25-2*L*cos(a)
      if(s>0)fly.userData.anchor=[.242+L*sin(a),2.25-L*cos(a),0]
    })
  }
  w.motion.push(t=>{
    const angle=2.2*t-.94*cos(t*1.17)
    shaft.rotation.y=fly.rotation.y=sleeve.rotation.y=angle
  })
  return w
}
