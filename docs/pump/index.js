import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bead,circle,steel,dark,charcoal,brass,copper} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),blue=paint(0x277997),red=paint(0xff6131)
  const water=paint(0x109fcd,.18,.256),white=paint(0xacfdff,.11,.223)
  const piston=group(root,[0,.12,.733])
  const inlet=group(root,[0,.16,.244],1.817,-1.97,0),outlet=group(root,[0,.16,.244],1.817,1.712,0)
  // Open the front half of the cylinder and the riser to show both valve seats.
  const half=(g,m,r,h,x,y,z,rot)=>{
    const geo=new T.CylinderGeometry(r,r,h,36,1,true,Math.PI/2,Math.PI)
    geo.rotateZ(rot)
    m=m.clone();m.side=T.DoubleSide
    return mesh(g,m,geo,x,y,z)
  }
  half(root,blue,.935,4.499,.169,0,0,Math.PI/2)
  for(const s of [-1,1]){
    box(root,steel,3.428,.184,1.016,-.371,s*.917,-.265)
    box(root,steel,.143,.184,1.016,2.346,s*.917,-.265)
    if(s>0)box(root,dark,.161,2.053,1.116,2.408,0,-.282)
    box(root,blue,.242,.723,.937,-2.053,s*.656,-.147)
    cyl(root,brass,.095,.183,-2.053,s*.884,.425,6)
  }
  const liquid=box(root,water,1,1.637,.738,0,0,-.306)
  cyl(piston,steel,.249,4.22,-2.145,0,0,44,'x')
  cyl(piston,brass,.818,.553,0,0,0,52,'x')
  for(const s of [-1,1])cyl(piston,charcoal,.83,.054,s*.161,0,0,44,'x')
  cyl(piston,copper,.381,.064,-.303,0,0,32,'x')
  cyl(piston,blue,.32,.236,-4.172,0,0,32,'x')
  const valves=[inlet,outlet].map((g,i)=>{
    const y0=i?1.971:-1.971
    half(root,blue,.464,2.254,1.817,y0,0,0)
    for(const s of [-1,1]){
      box(root,steel,.116,2.263,.573,1.817+s*.444,y0,-.204)
      box(g,brass,.232,.127,.538,s*.29,0,-.063)
    }
    const ball=bead(g,red,.261,0,.238,0,28)
    const end=i?3.034:-3.034
    cyl(root,dark,.62,.13,1.817,end,0,32,'y')
    cyl(root,water,.378,.172,1.817,end,0,32,'y')
    circle(8,.488,(x,z)=>cyl(root,brass,.059,.224,1.817+x,end,z,6,'y'))
    const stream=Array.from({length:11},(_,j)=>bead(g,white,.054,0,0,.216,8))
    return {ball,stream}
  })
  function update(t=0){
    const a=1.432*t
    piston.position.x=-.088+1.025*Math.cos(a)
    const left=piston.position.x+.276
    liquid.scale.x=2.324-left
    liquid.position.x=(2.324+left)/2
    valves.forEach(({ball,stream},i)=>{
      const lift=Math.max(0,(i?-1:1)*Math.sin(a))
      ball.position.y=.255+.422*lift
      stream.forEach((p,j)=>{
        const u=(j/11+(1-Math.cos(a))*(i?-1:1)+2)%1
        const y=2.026*u-(i?.791:.973)
        p.position.set(.298*Math.exp(-Math.pow((y-ball.position.y)*3.53,2)),y,.201)
        p.visible=lift>.059
      })
    })
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[-1.392,0,0,9.593,.281,.264,1.25],
      piston:[piston.position.x,0,0,3.808,.366,.283],
      inlet:[1.817,-1.894,0,2.981,.212,.123],
      outlet:[1.817,1.934,0,3.038,-.246,.218]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{piston,inlet,outlet},update,view}
}
