import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,annulus,circle,steel,light,dark,brass,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),blue=paint(0x28669c),glass=paint(0x4274a8),red=paint(0xf16f27)
  const r=1.106,Y=3.742
  const car=group(root,[0,-.003,.797],-r,0,0),weight=group(root,[0,.139,.39],r,0,0)
  const sheave=group(root,[0,.606,.377],0,Y,0),wheel=group(sheave)
  const ropes=[]
  for(const s of [-1,1]){
    box(root,dark,.266,9.121,.571,s*2.39,-.593,-1.012)
    box(root,steel,.112,8.653,.106,-r+s*.962,-.777,-.604)
    box(root,steel,.085,8.653,.125,r+s*.602,-.777,-.604)
  }
  for(let i=0;i<=4;i++)box(root,steel,4.78,.165,.458,0,-5.011+i*2.111,-1.046)
  box(root,dark,5.027,.303,.593,0,3.581,-.808)
  box(root,dark,5.122,.211,2.449,0,-5.219,0)
  box(car,blue,1.828,2.095,1.552,0,0,0)
  for(const s of [-1,1]){
    box(car,glass,.765,1.668,.061,s*.395,-.021,.797)
    box(car,light,.079,1.767,.093,s*.819,-.021,.81)
    box(car,teal,1.837,.182,1.659,0,s*.965,0)
    box(car,steel,.665,.215,.724,0,s*1.088,0)
    box(weight,dark,1.123,.17,.775,0,s*.875,0)
    box(weight,dark,.091,1.767,1.01,s*.49,0,-.188)
  }
  box(car,brass,1.497,.067,.08,0,.596,.833)
  box(car,brass,1.497,.067,.08,0,-.582,.833)
  for(let j=0;j<8;j++)box(weight,j%2?red:brass,.988,.179,.687,0,(j-3.5)*.2,0)
  cyl(sheave,blue,.774,1.032,0,0,-.924)
  cyl(wheel,dark,r-.014,.622)
  for(const z of [-.33,.33]){
    const side=group(wheel,null,0,0,z)
    annulus(side,teal,.804,r+.056,.099)
    circle(6,.544,(x,y,a)=>box(side,teal,.626,.146,.093,x,y,0).rotation.z=a)
  }
  cyl(wheel,steel,.371,.992)
  cyl(wheel,brass,.218,1.078,0,0,0,6)
  cyl(wheel,brass,.094,.097,0,.967,.431)
  for(const z of [-.207,0,.207]){
    mesh(sheave,steel,new T.TorusGeometry(r,.035,7,52,Math.PI),0,0,z)
    for(const s of [-1,1])ropes.push([s,cyl(root,steel,.035,1,s*r,0,z,12,'y')])
  }
  function update(t=0){
    const h=2.464*Math.sin(.994*t)
    car.position.y=h
    weight.position.y=-h
    wheel.rotation.z=-h/r
    sheave.userData.anchor=[-.967*Math.sin(wheel.rotation.z),.967*Math.cos(wheel.rotation.z),.465]
    for(const [s,rope] of ropes){
      const y=-s*h+(s===-1?1.153:.924)
      rope.position.y=(y+Y)/2
      rope.scale.y=Y-y
    }
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,-.117,0,11.99,.561,.216],
      car:[-r,car.position.y,0,3.667,.549,.171],
      weight:[r,weight.position.y,0,2.777,.524,.27],
      sheave:[0,Y,0,3.589,.353,.285]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{car,sheave,weight},update,view}
}
