import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,dark} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),keep=group(root,[0.972,0.957,0.426]),bailey=group(root,[1.645,-1.318,1.517]),gate=group(root,[0.086,-0.484,2.388])
  const stone=paint(0xdfb178,.112,.65),sand=paint(0xffda9f,.14,.641),wood=paint(0x743620,.147,.53),grass=paint(0x748c4a,.062,.841),red=paint(0xc93937,.112,.521)

  const rock=paint(0xc3afa1,.169),ash=paint(0x948479,.117)
  box(bailey,grass,5.916,.302,5.59,0,-1.531,0)
  box(bailey,stone,.704,.036,2.137,0,-1.359,1.57)
  function tower(g,x,z,w,y){
    box(g,rock,w,y+1.38,w,x,y/2-.69,z)
    box(g,ash,w+.073,.126,w+.073,x,y,z)
    for(const a of [-1,1])for(const b of [-1,1])box(g,sand,.154,.233,.154,x+a*(w-.121)/2,y+.152,z+b*(w-.121)/2)
    box(g,dark,.083,.322,.043,x,y-.413,z+w/2)
  }
  box(keep,stone,2.843,3.086,2.516,0,.162,-.643)
  box(keep,ash,2.934,.117,2.614,0,1.723,-.643)
  for(let i=0;i<7;i++)box(keep,sand,.212,.226,.193,(i-3)*.309,1.855,.529)
  for(const s of [-1,1]){
    for(const v of [-1,1]){
      tower(keep,s*1.306,v*1.122-.643,.524,2.093)
      tower(bailey,s*2.534,v*2.257,.604,-.042)
    }
    box(bailey,rock,.196,.965,4.536,s*2.534,-.902,0)
    box(bailey,rock,1.9,.965,.193,s*1.66,-.902,2.257)
    tower(gate,.61*s,2.257,.462,.32)
    for(let i=0;i<10;i++)box(bailey,stone,.207,.183,.239,s*2.534,-.352,(i-4.5)*.421)
    for(let i=0;i<4;i++)box(bailey,stone,.201,.183,.214,s*(1.012+i*.38),-.352,2.257)
  }
  box(bailey,rock,5.042,.969,.191,0,-.902,-2.257)
  for(let i=0;i<11;i++)box(bailey,stone,.211,.189,.206,(i-5)*.42,-.354,-2.257)
  box(keep,wood,.41,.754,.053,0,-.987,.616)
  for(let i=-1;i<=1;i++)for(const y of [.113,1.079]){
    box(keep,dark,.242,.376,.047,i*.709,y,.622)
    cyl(keep,dark,.122,.047,i*.709,y+.181,.622)
    box(keep,dark,.054,.426,.177,1.429,y,i*.618-.648)
  }
  mesh(gate,sand,new T.TorusGeometry(.398,.108,7,24,Math.PI),0,-.574,2.298)
  box(gate,rock,.872,.238,.36,0,-.117,2.245)
  cyl(keep,wood,.035,1.137,0,2.266,-.623,12,'y')
  const cloth=mesh(keep,red,new T.PlaneGeometry(.947,.414,17,1),.471,2.613,-.622)
  red.side=T.DoubleSide
  function update(t=0){
    const a=cloth.geometry.attributes.position
    for(let i=0;i<a.count;i++)a.setZ(i,.16*(a.getX(i)+.474)*Math.sin(7*a.getX(i)-3*t))
    a.needsUpdate=true
    cloth.geometry.computeVertexNormals()
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,0.243,0,9.068,0.489,0.379,1.294],
      keep:[0,0.67,-0.453,6.121,0.564,0.263],
      bailey:[0,-0.618,1.076,7.044,0.601,0.982],
      gate:[0,-0.437,2.211,3.242,0.415,0.216]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{keep,bailey,gate},update,view}
}
