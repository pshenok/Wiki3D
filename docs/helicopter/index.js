import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,bead,plate,circle,steel,light,dark,brass} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),white=paint(0xf5faff,.23,.26),orange=paint(0xff5d22,.25,.3)
  const glass=paint(0x17456b,.5,.131),navy=paint(0x163454,.43,.32)
  const body=group(root,[-1.82,0,.85]),rotor=group(root,[0,.12,0],-1,1.852,0)
  const tail=group(root,[0,0,.126],4.407,.71,.338)
  const egg=(p,m,x,y,z,a,b,c)=>{
    const o=bead(p,m,1,x,y,z,44)
    o.scale.set(a,b,c)
    return o
  }
  egg(body,white,-1.165,-.078,0,2.211,1.136,.994)
  egg(body,orange,-1.209,-.377,0,2.135,.927,.999)
  egg(body,navy,-1.339,-.731,0,1.754,.652,.754)
  egg(body,orange,-.457,.884,0,1.237,.531,.724)
  egg(body,glass,-2.277,.08,0,1.195,.933,.911)
  // Two curved window frames follow the surface of the canopy.
  for(const h of [0,1]){
    const arc=Array.from({length:41},(_,i)=>{
      const a=(i/40-.5)*Math.PI
      return h?new T.Vector3(-2.277-1.133*Math.cos(a),-.238,.865*Math.sin(a)):
        new T.Vector3(-2.277-1.197*Math.cos(a),.08+.936*Math.sin(a),0)
    })
    mesh(body,white,new T.TubeGeometry(new T.CatmullRomCurve3(arc),48,.033,7))
  }
  for(const s of [-1,1]){
    bar(body,white,.058,[-2.056,.832,.57*s],[-2.254,-.27,.915*s])


    egg(body,glass,-1.276,.216,s*.951,.552,.383,.081)
    egg(body,glass,-.293,.216,s*.84,.376,.322,.085)
    box(body,navy,.211,.055,.042,-1.289,-.29,s*1.015)
    cyl(body,steel,.218,.693,.764,1.009,s*.376,32,'x')
    cyl(body,dark,.159,.078,1.111,1.009,s*.376,32,'x')
    for(let i=0;i<6;i++)box(body,dark,.065,.231,.062,-.766+i*.135,1.024,s*.657).rotation.z=-.21
    for(const x of [-2.01,-.312])bar(body,navy,.077,[x,-.781,s*.482],[x+.13,-1.751,s*.989])
    bar(body,steel,.086,[-2.708,-1.749,s*.989],[.656,-1.749,s*.989])
    bar(body,steel,.086,[-2.708,-1.749,s*.989],[-2.966,-1.571,s*.989])
    bar(body,dark,.054,[-2.966,-1.571,s*.989],[-3.101,-1.401,s*.989])
  }
  const boom=group(body,null,2.177,.35,0)
  boom.rotation.z=.15
  cyl(boom,orange,.457,4.712,0,0,0,32,'x',.127)
  for(let j=0;j<3;j++)cyl(boom,white,.226-j*.015,.088,.992+j*.217,0,0,32,'x')
  const fin=new T.Shape()
  fin.moveTo(3.825,.54);fin.lineTo(4.481,1.944);fin.lineTo(4.847,1.923)
  fin.lineTo(4.559,.483);fin.lineTo(4.282,-.04);fin.lineTo(4.039,-.056);fin.closePath()
  plate(body,white,fin,.122)
  bead(body,orange,.096,4.637,1.941,0)
  box(body,orange,.548,.073,2.224,3.389,.549,0)
  cyl(body,steel,.125,.339,4.407,.71,.117)
  cyl(body,dark,.143,.591,-1,1.569,0,32,'y')
  cyl(body,steel,.401,.126,-1,1.515,0,32,'y')
  cyl(rotor,steel,.304,.223,0,0,0,32,'y')
  cyl(rotor,orange,.201,.153,0,.149,0,32,'y')
  circle(4,0,(x,z,a)=>{
    const blade=group(rotor)
    blade.rotation.y=a+.124
    bar(blade,steel,.058,[.196,-.23,0],[.613,0,0])
    box(blade,dark,.769,.146,.11,.386,0,0)
    box(blade,paint(0x4e6c8f),3.464,.054,.252,2.36,0,0).rotation.x=.234
    box(blade,light,.141,.056,.252,4.152,0,0).rotation.x=.234
    box(blade,brass,.313,.056,.253,4.379,0,0).rotation.x=.234
  })
  circle(3,0,(x,y,a)=>{
    const blade=group(tail)
    blade.rotation.z=a
    box(blade,navy,.832,.145,.044,.414,0,0)
    box(blade,white,.103,.146,.046,.742,0,0)
    box(blade,orange,.174,.146,.046,.901,0,0)
  })
  cyl(tail,steel,.161,.192)
  cyl(tail,brass,.097,.083,0,0,.114)
  function update(t=0){
    rotor.rotation.y=t*2.17
    tail.rotation.z=-t*5.04
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[-.069,.48,0,11.59,-.537,.278,1.58],
      rotor:[-1,1.853,0,9.969,-.477,.928,1.1],
      tail:[4.38,.826,0,3.224,.271,.177],
      body:[-1.191,-.133,0,5.952,-.789,.129,1.193]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{rotor,tail,body},update,view}
}
