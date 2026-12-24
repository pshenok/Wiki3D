import {exhibit} from '../lib/exhibit.js'
import {bead,box,group,bar,cyl,steel,light,dark,charcoal,brass,teal,copper,tau} from '../gears/parts.js'
const {sin,cos,PI}=Math
function lens(p,x,y,z,r){
  cyl(p,charcoal,r,r*.84,x,y,z)
  cyl(p,teal,r*.784,r*.12,x,y,z+r*.435)
  cyl(p,dark,r*.534,r*.076,x,y,z+r*.518)
  bead(p,light,r*.109,x-.2*r,y+.25*r,z+r*.564,8)
}
export function create(){
  const w=exhibit([0.473,0.624,0,8.45,6.433,0.561,0.316])
  const wheels=w.detail('mobility',[-1.85,-.823,1.42],[0,-.413,.917,6.43,3.71,.09,.43])
  const mast=w.detail('mast',[1.393,2.882,.259],[1.077,2.474,.194,3.29,3.178,.638,.224])
  const arm=w.detail('arm',[3.116,-.188,1.142],[2.513,.376,.866,3.88,3.43,1.027,.426])
  box(wheels,light,3.77,.996,2.267,0,.438,0)
  box(wheels,steel,4.009,.209,2.482,0,1.019,0)
  for(const s of [-1,1]){
    const z=1.461*s
    for(const x of [-1.963,0,1.963]){
      const g=group(wheels,null,x,-.798,z)
      cyl(g,charcoal,.667,.616)
      cyl(g,steel,.424,.636)
      cyl(g,dark,.295,.663)
      cyl(g,copper,.156,.733)
      for(let j=0;j<20;j++){
        const a=tau*j/20
        box(g,dark,.065,.072,.62,.67*sin(a),.67*cos(a),0).rotation.z=-a
      }
      bar(wheels,steel,.096,[x,-.785,z],[x<0?-1.18:1.12,.163,z])
    }
    bar(wheels,light,.107,[-1.18,.163,z],[1.12,.163,z])
    bar(wheels,steel,.161,[0,.18,z],[0,.18,0])
  }
  cyl(mast,light,.161,1.82,1.217,1.937,.276,16,'y')
  const head=group(mast,null,1.217,2.869,.276)
  box(head,light,.657,.671,1.233)
  box(head,dark,.538,.481,.733,0,.548,0)
  for(let s of [-1,1]){
    const eyes=group(head,null,.358,0,s*.361)
    eyes.rotation.y=PI/2
    lens(eyes,0,0,0,.194)
  }
  w.motion.push(t=>head.rotation.y=-.36+.66*sin(.626*t))
  const at=[[1.914,.597,.796],[2.55,1.34,1.098],[3.282,-.152,1.254]]
  at.forEach((p,i)=>{
    if(i)bar(arm,light,.156,at[i-1],p)
    cyl(arm,dark,.253,.445,...p)
    cyl(arm,brass,.134,.462,...p)
  })
  cyl(arm,steel,.384,.593,3.282,-.387,1.254,10,'y')
  cyl(arm,charcoal,.12,.505,3.282,-.895,1.254,18,'y')
  for(let j=0;j<7;j++)box(wheels,dark,.068,1.04,1.165,-2.6+j*.135,.859,0)
  box(wheels,brass,.62,.344,.714,-.34,1.287,-.48)
  return w
}
