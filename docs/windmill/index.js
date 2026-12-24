import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,circle,light,charcoal,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),sails=group(root,[0,1.126,1.479]),mill=group(root,[0.913,-0.557,0.481]),canal=group(root,[1.82,-1.902,0.347])
  const brick=paint(0xb15d37,.117,.643),wood=paint(0x743620,.147,.53),grass=paint(0x748c4a,.062,.841),cream=paint(0xffefcd,.091,.642),red=paint(0xc93937,.112,.521)

  box(canal,grass,3.86,.315,3.437,-.56,-2.137,0)
  box(canal,teal,.985,.213,3.574,1.847,-2.144,0)
  cyl(mill,brick,1.319,3.221,0,-.408,0,28,'y',.804)
  for(const y of [.707,1.234])cyl(mill,cream,.96,.117,0,y,0,28,'y')
  cyl(mill,charcoal,1.056,.93,0,1.706,0,16,'y',.276)
  box(mill,wood,.551,.962,.287,0,-1.526,1.185)
  for(const s of [-1,1])for(let j=0;j<3;j++)box(mill,light,.298,.339,.224,s*(1.178-j*.137),-1.36+j*.817,0)
  const rotor=group(sails,null,0,1.161,1.409)
  cyl(rotor,red,.215,1.032,0,0,-.349)
  circle(4,1,(x,y,a)=>{
    const blade=group(rotor)
    blade.rotation.z=a
    box(blade,wood,2.943,.114,.141,1.481,0,0)
    box(blade,cream,1.994,.407,.045,1.912,.262,-.03)
    for(let i=0;i<10;i++)box(blade,wood,.038,.543,.093,.85+i*.231,.197,0)
    box(blade,wood,2.15,.049,.074,1.883,.457,0)
  })
  function update(t=0){rotor.rotation.z=t*.733}
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,0.53,0,7.459,0.468,0.213,1.054],
      sails:[0,1.163,1.408,6.889,0.199,0.18],
      mill:[0,0,0,5.619,1.241,0.249],
      canal:[0.928,-1.667,0.176,4.762,1.356,0.649]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{sails,mill,canal},update,view}
}
