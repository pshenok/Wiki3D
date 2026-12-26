import {exhibit} from '../lib/exhibit.js'
import {paint,group,box,cyl,bead,plate,gear,steel,dark,charcoal,teal,brass,copper} from '../gears/parts.js'
import {T,ink} from '../lib/forms.js'
import {flange} from '../ballvalve/index.js'
const {sin,cos,PI}=Math

export function create(){
  const w=exhibit([0,0,0,6.85,5.69,.19,.14])
  const gears=w.detail('wheels',[.337,1.365,.172],[0,0,0,4.5,5.75,.14,.11])
  const ports=w.detail('ports',[-2.258,.32,0],[0,0,0,6.73,4.27,0,.07])
  const fluid=w.detail('pockets',[.41,-2.108,.376],[0,0,0,5.95,5.71,0,0])
  const speed=1.589,step=PI/8
  w.interval=step/speed
  const blue=paint(0x096cdb,.08,.48),white=ink(0xffffff)
  const arrows=group(ports)
  for(const s of [-1,1]){
    flange(ports,2.81*s,.441,teal)
    // Cut both pipes along the same plane so the two mouths stay visible.
    for(const side of [-1,1])box(ports,teal,1.54,.13,.86,2.026*s,.505*side,-.08)
    const channel=new T.Shape()
    channel.moveTo(.425,-.44)
    for(const [x,y] of [[.89,-.44],[1.065,-.625],[1.32,-.5],[1.32,-.44],[2.82,-.44],
                        [2.82,.44],[1.32,.44],[1.32,.5],[1.065,.625],[.89,.44],[.425,.44]])
      channel.lineTo(x,y)
    channel.closePath()
    plate(ports,blue,channel,.70,0,0,.008,0).scale.x=s
    box(arrows,white,.76,.064,.04,1.99*s,0,.44)
    for(const side of [-1,1])
      box(arrows,white,.238,.063,.041,1.99*s+.299,side*.068,.44).rotation.z=-side*.69
    // The gear faces mask the liquid in the narrow spaces between teeth.
    cyl(fluid,blue,1.205,.77,0,s*1.06,s*.002,80)
    cyl(ports,dark,1.426,.148,0,s*1.06,-.527,58)
    const rotor=group(gears,null,0,s*1.06,0)
    rotor.name=s>0?'upper':'lower'
    gear(rotor,s===1?brass:steel,16,.1325,.832,.243)
    cyl(rotor,charcoal,.243,1.27)
    box(rotor,copper,.19,.071,.103,.073,0,.639)
    const dot=group(rotor)
    cyl(dot,charcoal,.136,.05,0,.66,.441,24)
    cyl(dot,white,.085,.06,0,.66,.45,24)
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
    const marker=bead(fluid,white,.083,0,0,0,16)
    marker.name=s>0?'upperPath':'lowerPath'
    w.motion.push((t,id)=>{
      const turn=t*speed
      rotor.rotation.z=-s*turn+(s<0?step/2:0)
      marker.visible=id!=='wheels'
      dot.visible=!marker.visible
      // Follow one gap from inlet to outlet. The gears are offset by
      // half a tooth, so the marked pockets enter the casing in sequence.
      const angle=T.MathUtils.euclideanModulo(turn+4*step-(s>0?step/2:0),2*PI)-4*step
      const arc=T.MathUtils.clamp(angle,-step,PI+step)
      const u=Math.abs(angle-arc)/(3*step)
      const side=angle<0?-1:1
      const x=-1.06*cos(arc)+side*1.66*u
      const y=T.MathUtils.lerp(1.06+1.06*sin(arc),.282,T.MathUtils.smoothstep(u,0,.237))
      marker.position.set(x,s*y,.46)
      marker.scale.setScalar(1-T.MathUtils.smoothstep(u,.82,1))
    })
  }
  w.motion.push((t,id)=>arrows.visible=id!=='wheels')
  w.update()
  box(ports,dark,2.775,1.09,.18,0,0,-.523)
  return w
}
