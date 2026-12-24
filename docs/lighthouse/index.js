import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,bead,trim,circle,steel,dark,charcoal,brass} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),tower=group(root,[0.871,-0.991,0]),gallery=group(root,[0.886,1.552,0.462]),lantern=group(root,[0,2.067,0.271])
  const wood=paint(0x743620,.147,.53),cream=paint(0xffefcd,.091,.642),red=paint(0xc93937,.112,.521)

  for(let i=0;i<5;i++)cyl(tower,i%2?red:cream,1.12-i*.102,.804,0,-2.032+i*.8,0,48,'y',1.018-i*.102)
  cyl(tower,dark,1.348,.277,0,-2.551,0,48,'y')
  box(tower,wood,.36,.742,.186,0,-2.071,1.064)
  for(let i=0;i<4;i++)box(tower,dark,.172,.324,.143,0,-1.244+i*.792,.974-i*.099)
  cyl(gallery,charcoal,1.093,.154,0,1.519,0,40,'y')
  circle(18,1,(x,z)=>cyl(gallery,dark,.025,.319,x,1.724,z,8,'y'))
  trim(gallery,steel,1,.029,0,1.885,0).rotation.x=Math.PI/2
  circle(8,.596,(x,z)=>cyl(lantern,dark,.038,.962,x,2.031,z,8,'y'))
  cyl(lantern,red,.78,.418,0,2.69,0,32,'y',.115)
  bead(lantern,brass,.121,0,2.961,0)
  bead(lantern,new T.MeshBasicMaterial({color:0xffdf75}),.289,0,2.077,0)
  const sweep=group(lantern),glow=new T.MeshBasicMaterial({color:0xffdc7c,transparent:true,opacity:.224,depthWrite:false})
  cyl(sweep,glow,.103,2.533,1.27,2.077,0,24,'x',.462)
  function update(t=0){sweep.rotation.y=t}
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,0.123,0,6.993,0.457,0.197],
      tower:[0,-0.39,0,5.719,0.273,0.23],
      gallery:[0,1.755,0,3.198,0.451,0.52],
      lantern:[0,2.191,0,2.293,0.347,0.133]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{tower,gallery,lantern},update,view}
}
