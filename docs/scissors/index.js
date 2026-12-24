import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,bar,trim,annulus,plate,steel,light,dark,brass} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),handles=group(root,[-2.603,.842,0]),blades=group(root,[2.212,.274,0]),hinge=group(root,[0,0,.252])
  const blue=paint(0x157bcb,.206),red=paint(0xec423d,.223)
  const levers=[]
  for(const s of [-1,1]){
    const arm=group(handles,null,0,0,s*.097),blade=group(blades,null,0,0,s*.097),m=s>0?red:blue
    levers.push({s,arm,blade})
    const loop=group(arm,null,-2.423,-s*.674,0)
    annulus(loop,m,.497,.719,.306,0,.044).scale.x=1.29
    trim(loop,dark,.484,.054,0,0,.119).scale.x=1.286
    const shaft=new T.Shape()
    shaft.moveTo(.082,-s*.226).lineTo(-1.908,-s*.851).lineTo(-1.964,-s*.396)
    shaft.quadraticCurveTo(-.903,-s*.309,-.222,s*.191).lineTo(.054,s*.229).closePath()
    plate(arm,steel,shaft,.146)
    bar(arm,m,.187,[-1.766,-s*.593,.012],[-.849,-s*.234,.012])
    const shape=new T.Shape()
    shape.moveTo(-.081,-.234*s).lineTo(3.318,-.034*s).quadraticCurveTo(3.649,.119*s,3.292,.229*s)
    shape.lineTo(.097,.346*s).lineTo(-.13,.223*s).closePath()
    plate(blade,steel,shape,.143)
    const bevel=new T.Shape()
    bevel.moveTo(.199,-s*.219).lineTo(3.317,-s*.028).lineTo(3.334,s*.018).lineTo(.183,-s*.103).closePath()
    plate(blade,light,bevel,.017,0,0,.079,0)
  }
  cyl(hinge,dark,.366,.337)
  cyl(hinge,brass,.284,.423)
  cyl(hinge,light,.163,.457)
  box(hinge,dark,.244,.041,.022,0,0,.231).rotation.z=.684
  function update(t=0){
    const a=.2+.19*Math.cos(t*1.62)
    levers.forEach(({arm,blade,s})=>{arm.rotation.z=blade.rotation.z=s*a})
    handles.userData.anchor=[-2.457,.674+2.397*Math.sin(a),-.084]
    blades.userData.anchor=[2.214,.14+2.214*Math.sin(a),.097]
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[.179,0,0,8.247,-.216,.29,1.459],
      handles:[-1.846,0,0,5.393,-.547,.197],
      hinge:[0,0,0,2.396,.636,.27],
      blades:[1.826,0,0,4.935,-.387,.317,1.255]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{handles,hinge,blades},update,view}
}
