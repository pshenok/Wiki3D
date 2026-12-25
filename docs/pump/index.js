import {T,ink} from '../lib/forms.js'
import {group,mesh,paint,box,cyl,bead,circle,steel,dark,charcoal,brass,copper} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),blue=paint(0x277997),red=paint(0xff6131)
  const water=paint(0x109fcd,.18,.36),white=ink(0xe2ffff)
  const speed=1.432,radius=.261,opening=.174
  const seated=.127/2+Math.sqrt(radius*radius-opening*opening)
  function arrow(parent,color,x,y,z){
    const mark=group(parent,null,x,y,z)
    box(mark,color,.065,.53,.035,0,0,0)
    for(const s of [-1,1])box(mark,color,.065,.232,.035,s*.064,.177,0).rotation.z=s*.72
    return mark
  }
  const piston=group(root,[-2.55,0,.249])
  const inlet=group(root,[-.32,-.31,.18],1.817,-1.97,0),outlet=group(root,[-.32,.86,.18],1.817,1.712,0)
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
  const direction=arrow(piston,ink(0xffc531),-.69,.467,.54)
  direction.name='direction'
  const liquid=box(root,water,1,1.637,.738,0,0,-.306)
  liquid.name='chamber'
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
    // Show the liquid behind the cut face, leaving the seat visible.
    box(g,water,.768,2.31,.256,0,y0-g.position.y,-.1)
    const ball=bead(g,red,radius,0,seated,0,28)
    ball.name='ball'
    ball.position.z=.033
    const flow=arrow(g,white,0,-.466,.225)
    flow.name='flow'
    const end=i?3.034:-3.034
    cyl(root,dark,.62,.13,1.817,end,0,32,'y')
    cyl(root,water,.378,.172,1.817,end,0,32,'y')
    circle(8,.488,(x,z)=>cyl(root,brass,.059,.224,1.817+x,end,z,6,'y'))
    const stream=Array.from({length:14},()=>bead(g,white,.035,0,0,0,8))
    return {ball,flow,stream}
  })
  function update(t=0){
    const a=speed*t+Math.PI/2
    const intake=Math.sin(a)
    piston.position.x=-.088+1.025*Math.cos(a)
    direction.rotation.z=intake>0?Math.PI/2:-Math.PI/2
    direction.visible=Math.abs(intake)>1e-6
    const left=piston.position.x+.2765
    liquid.scale.x=2.324-left
    liquid.position.x=(2.324+left)/2
    valves.forEach(({ball,flow,stream},i)=>{
      const lift=Math.max(0,(i?-1:1)*intake)
      ball.position.y=seated+.422*lift
      flow.visible=lift>1e-6
      // Trace the two paths around the lifted ball. Keep the dots out
      // of the seat until the gap can accommodate their diameter.
      stream.forEach((p,j)=>{
        p.visible=lift>.32
        if(!p.visible)return
        const u=(Math.floor(j/2)/7+(1-Math.cos(a))*(i?-1:1)+2)%1
        const y=-.08+(i?1.34:1.17)*u
        const spread=T.MathUtils.smoothstep(y,.065,ball.position.y-.07)
        const merge=1-T.MathUtils.smoothstep(y,ball.position.y+.07,ball.position.y+.49)
        p.position.set((j%2?1:-1)*(.068+.254*spread*merge),y,.176)
      })
    })
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[-1.392,0,0,9.593,.18,.13,1.25],
      piston:[-.24,0,0,7.18,.09,.055,1.04],
      inlet:[1.817,-1.894,0,2.981,.212,.123],
      outlet:[1.817,1.934,0,3.038,-.246,.218]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,interval:Math.PI/(2*speed),targets:{piston,inlet,outlet},update,view}
}
