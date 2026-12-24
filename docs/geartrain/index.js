import {exhibit} from '../lib/exhibit.js'
import {group,box,cyl,bar,gear,circle,steel,dark,charcoal,teal,brass} from '../gears/parts.js'
const {PI}=Math

export function create(){
  const w=exhibit([.504,0,0,8.394,4.343,.41,.417])
  const input=w.detail('driver',[-2.357,.23,.282],[-2.114,0,0,3.482,3.09,.344,.321])
  const center=w.detail('cluster',[0,.953,0],[0,0,0,4.774,4.171,.819,.381])
  const output=w.detail('driven',[2.88,.761,-.169],[2.683,0,0,4.495,4.293,.419,.355])
  const m=.101,x=m*27
  const pinion=(g,z)=>{
    const hub=group(g,null,0,0,z)
    gear(hub,brass,18,m,.438,.275)
    cyl(hub,brass,.304,.519)
    cyl(hub,charcoal,.083,.468,.514,0,0)
  }
  const wheel=(g,z)=>{
    const disc=group(g,null,0,0,z)
    gear(disc,teal,36,m,.438,1.372)
    cyl(disc,teal,.448,.591)
    circle(6,1.458,(a,b,i)=>{
      bar(disc,teal,.137,[0,0,0],[a,b,0])
      cyl(disc,i?steel:brass,.089,.464,a,b,0,6)
    })
  }
  input.position.x=-x
  output.position.x=x
  input.userData.anchor=[.44,.216,.588]
  output.userData.anchor=[1.116,.318,-.218]
  pinion(input,.565)
  wheel(center,.565)
  pinion(center,-.565)
  wheel(output,-.565)
  for(const g of [input,center,output]){
    cyl(g,steel,.239,2.419)
    box(g,dark,.184,.073,.061,.065,0,1.22)
  }
  w.motion.push(t=>{
    input.rotation.z=2*t
    center.rotation.z=-t+PI/36
    output.rotation.z=t/2+PI/72
  })
  return w
}
