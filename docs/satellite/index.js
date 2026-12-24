import * as T from '../lib/three.module.min.js'
import {globe} from '../moon/index.js'

const {sin,cos,PI,min,max}=Math,tau=2*PI
const V=(...p)=>new T.Vector3(...p)
const metal=(color,m=.49,r=.32)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r,side:T.DoubleSide})
const steel=metal(0xbed2ea),porcelain=metal(0xf2f4f6,.21),black=metal(0x233044),gold=metal(0xeaa135,.66)
const blue=metal(0x2464db,.21),deep=metal(0x1938a9,.22),violet=metal(0x4637c8,.19)
const flat=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1})
function add(g,geo,m,p){
  const o=new T.Mesh(geo,m)
  o.position.copy(p)
  g.add(o)
  return o
}
function box(g,x,y,z,w,h,d,m){return add(g,new T.BoxGeometry(w,h,d),m,V(x,y,z))}
function rod(g,a,b,r,m){
  const d=b.clone().sub(a)
  const obj=add(g,new T.CylinderGeometry(r,r,d.length(),9),m,a.clone().lerp(b,.5))
  obj.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())
  return obj
}
function chassis(g){
  box(g,0,0,0,.858,.85,.92,gold)
  for(const j of [-1,1]){
    for(const k of [-1,1])box(g,.424*j,.418*k,0,.043,.044,.96,steel)
    box(g,0,0,.49*j,.9,.882,.08,black)
    box(g,0,0,.533*j,.837,.83,.018,rim)
    box(g,0,.432*j,0,.505,.026,.58,steel)
    for(let i=-3;i<=3;i++)box(g,0,.45*j,.078*i,.455,.019,.036,black)
    box(g,.449*j,0,0,.051,.4,.36,black)
    rod(g,V(j*.41,0,0),V(j*.83,0,0),.076,steel)
    rod(g,V(j*.49,0,0),V(j*.6,0,0),.116,gold)
    rod(g,V(j*.36,.39,-.43),V(j*.53,.51,-1.1),.018,steel)
    add(g,new T.SphereGeometry(.036,9,6),flat(0xdbf9ff),V(j*.53,.51,-1.1))
  }
  for(const i of [-1,1])for(const j of [-1,1]){
    const nozzle=add(g,new T.CylinderGeometry(.057,.086,.176,12),black,V(i*.275,j*.28,-.628))
    nozzle.rotation.x=PI/2
    rod(g,V(i*.275,j*.28,-.716),V(i*.275,j*.28,-.724),.082,steel)
  }
}
const rim=metal(0xe2a744,.44,.43)
function wings(g){
  for(const sign of [-1,1]){
    const panel=new T.Group()
    g.add(panel)
    panel.rotation.x=-.49
    for(let k=0;k<3;k++){
      const u=sign*(.91+k*.505)
      box(panel,u,0,0,.501,1.017,.065,steel)
      box(panel,u,0,0,.458,.982,.073,black)
      for(let i=0;i<3;i++)for(let j=0;j<6;j++){
        const x=u+(i-1)*.148,y=(j-2.5)*.162
        const color=i===1?deep:(i+j+k)%3?blue:violet
        box(panel,x,y,0,.138,.149,.08,color)
      }
      for(const d of [-1,1]){
        box(panel,u,d*.493,0,.494,.023,.106,rim)
        for(const y of [-.29,.29])box(panel,u+d*.241,y,0,.035,.1,.108,steel)
      }
    }
  }
}
function dish(g){
  rod(g,V(0,0,.53),V(0,0,.71),.163,black)
  const surface=[]
  for(let i=0;i<=21;i++){
    const r=i*.025
    surface.push(new T.Vector2(r,r*r*.79))
  }
  const bowl=add(g,new T.LatheGeometry(surface,56),porcelain,V(0,0,.71))
  bowl.rotation.x=PI/2
  add(g,new T.TorusGeometry(.525,.018,8,54),steel,V(0,0,.926))
  for(let j=0;j<3;j++){
    const a=j*tau/3
    rod(g,V(.466*sin(a),.466*cos(a),.88),V(0,0,1.066),.013,black)
  }
  rod(g,V(0,0,.998),V(0,0,1.115),.073,gold)
  rod(g,V(0,0,1.11),V(0,0,1.137),.059,black)
}

export function create(){
  const root=new T.Group(),system=new T.Group(),targets={}
  root.add(system)
  function part(g,id,p){
    const o=targets[id]=new T.Group()
    o.userData.anchor=p
    g.add(o)
    return o
  }
  const earth=part(root,'earth',[0,0,.69]),orbit=part(root,'orbit',[-3.68,0,0])
  const panels=part(system,'panels',[1.55,.11,.07]),antenna=part(system,'antenna',[0,0,1.12])
  const bus=new T.Group()
  system.add(bus)
  globe(earth,1.79,[-.43,.56,.71])
  const radius=3.68
  add(orbit,new T.TorusGeometry(radius,.026,8,160),flat(0x7ecddd,.8),V()).rotation.x=PI/2
  for(let i=0;i<48;i++){
    const angle=tau*i/48
    add(orbit,new T.SphereGeometry(.034,8,6),flat(0xc2fcff),V(radius*cos(angle),0,-radius*sin(angle)))
  }
  chassis(bus)
  wings(panels)
  dish(antenna)
  let angle
  function update(t=0,id=''){
    angle=.88+t*.173
    system.position.set(radius*cos(angle),0,-radius*sin(angle))
    system.rotation.y=angle-PI/2
    const close=id==='panels'||id==='antenna'
    orbit.visible=!close&&id!=='earth'
    earth.visible=!close
    system.visible=id!=='earth'
    system.scale.setScalar(id==='orbit'?.53:1)
  }
  function view(id,aspect=1){
    if(id==='earth')return {center:[0,0,0],span:4.74,yaw:-.21,pitch:.18}
    if(id==='panels'||id==='antenna'){
      const dish=id==='antenna'
      const center=system.position.clone()
      if(dish)center.multiplyScalar(.83)
      return {center:center.toArray(),span:dish?2.54:5/min(2.12,max(1,aspect)),yaw:angle-PI/2+(dish?.72:.26),pitch:dish?.51:.39}
    }
    return {center:[0,0,0],span:(id==='orbit'?9.6:10.85)/min(1.34,max(1,aspect)),yaw:.09,pitch:.74}
  }
  update()
  return {root,targets,update,view}
}
