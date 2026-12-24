import {exhibit} from '../lib/exhibit.js'
import {paint,group,box,cyl,bead,trim,tau,steel,dark,brass,copper} from '../gears/parts.js'
import {T,path,surface} from '../lib/forms.js'
const {sin,cos,PI}=Math

export function create(){
  const w=exhibit([0,0,0,7.58,5.03,.296,.243])
  const shaft=w.detail('shaft',[2.76,1.363,0],[1.958,.842,0,4.383,3.595,.42,.36])
  const flight=w.detail('flight',[.126,.227,.646],[0,0,0,4.51,3.24,.31,.397])
  const water=w.detail('pockets',[-1.82,-1.41,.283],[-.703,-.695,0,6.685,3.668,.264,.199])
  const tilt=.445,turns=4.5,length=6.76
  for(const g of [shaft,flight,water]){
    g.rotation.z=tilt
    const [x,y,z]=g.userData.anchor
    g.userData.anchor=[x*cos(tilt)+y*sin(tilt),y*cos(tilt)-x*sin(tilt),z]
  }
  const axle=group(shaft),blade=group(flight)
  cyl(axle,steel,.219,7.982,0,0,0,34,'x')
  cyl(axle,dark,.389,.424,3.703,0,0,6,'x')
  box(axle,brass,.204,.186,.148,3.693,.349,0)
  const mat=brass.clone()
  mat.side=T.DoubleSide
  surface(blade,mat,(u,v)=>{
    const a=u*tau*turns,r=.194+.768*v
    return [(u-.5)*length,r*cos(a),r*sin(a)]
  },271,4)
  path(blade,copper,u=>[(u-.5)*length,.96*cos(u*turns*tau),.96*sin(u*turns*tau)],.033,301)
  const blue=paint(0x297291)
  blue.side=T.DoubleSide
  surface(shaft,blue,(u,v)=>[length*(u-.5),-1.023*sin(PI*(.827*v-.139)),-1.023*cos(PI*(.827*v-.139))],22,42)
  for(const x of [-3.22,3.22]){
    const rim=trim(shaft,dark,1.053,.077,x,0,0)
    rim.rotation.y=PI/2
  }
  const drops=Array.from({length:5},()=>{
    const parcel=bead(water,paint(0x20d9ef),1,0,0,0,26)
    parcel.scale.set(.419,.159,.46)
    return parcel
  })
  w.motion.push(t=>{
    const phase=t*.45
    blade.rotation.x=axle.rotation.x=-tau*phase
    drops.forEach((p,i)=>{
      const x=(i+phase)%5
      p.position.set(length*(x/turns-.5),-.693,.222)
      p.visible=x<=turns
    })
  })
  return w
}
