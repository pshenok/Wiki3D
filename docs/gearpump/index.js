import {exhibit} from '../lib/exhibit.js'
import {paint,group,box,cyl,bead,plate,annulus,gear,steel,dark,charcoal,teal,brass,copper} from '../gears/parts.js'
import {T} from '../lib/forms.js'
import {flange} from '../ballvalve/index.js'
const {sin,cos,PI}=Math

export function create(){
  const w=exhibit([0,0,0,6.46,5.23,.329,.33])
  const gears=w.detail('wheels',[.337,1.365,.172],[0,.189,0,3.79,4.615,.348,.18])
  const ports=w.detail('ports',[-2.258,.32,0],[-1.88,0,0,3.045,2.696,.64,.34])
  const fluid=w.detail('pockets',[.41,-2.108,.376],[0,-1.411,0,3.423,2.782,.199,.385])
  for(const s of [-1,1]){
    flange(ports,2.81*s,.441,teal)
    const end=group(ports,null,2.02*s,0,0)
    end.rotation.y=PI/2
    annulus(end,teal,.44,.569,1.404)
    cyl(ports,dark,1.426,.148,0,s*1.06,-.527,58)
    const rotor=group(gears,null,0,s*1.06,0)
    gear(rotor,s===1?brass:steel,16,.1325,.832,.243)
    cyl(rotor,charcoal,.243,1.27)
    box(rotor,copper,.19,.071,.103,.073,0,.639)
    const casing=group(ports,null,0,s*1.06,-.426)
    const arc=new T.Shape()
    arc.absarc(0,0,1.436,-.41,PI+.41,false)
    arc.absarc(0,0,1.214,PI+.41,-.41,true)
    arc.closePath()
    plate(casing,teal,arc,.971,0,0,.402)
    if(s<0)casing.rotation.z=PI
    for(let i=0;i<5;i++){
      const a=PI*i/4
      cyl(casing,steel,.067,.109,1.33*cos(a),1.33*sin(a),.918,6)
    }
    const packets=Array.from({length:10},()=>bead(fluid,paint(0x15c6fc),.106))
    w.motion.push(t=>{
      const angle=-s*t*1.589+(s<0?PI/16:0)
      rotor.rotation.z=angle
      packets.forEach((ball,i)=>{
        const step=t*1.589+(s<0?PI/16:0)
        const f=(step+PI/16)%(PI/8)
        const a=PI+PI/8-i*PI/8-f
        ball.position.set(1.064*cos(a),s*(1.06+1.064*sin(a)),.432)
      })
    })
  }
  box(ports,dark,2.775,1.09,.18,0,0,-.523)
  return w
}
