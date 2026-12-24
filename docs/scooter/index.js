import {T,model,group,mesh,box,bar,bead,path,surface,metal,tau} from '../lib/forms.js'
import {cyl,annulus,plate} from '../gears/parts.js'
const {sin,cos,PI,min,max}=Math

export function create(){
  const {root,part,targets}=model()
  const wheels=part('wheels',[1.963,-1.57,.112]),deck=part('deck',[.151,-1.741,.357])
  const stem=part('stem',[.047,2.959,0]),joint=part('hinge',[-1.665,-1.033,.298])
  const silver=metal(0xb6c7d7),dark=metal(0x243853),pink=metal(0xf74667)
  const mint=metal(0x31d8c0),yellow=metal(0xe7ac43)
  const rear=1.898,front=-1.951,base=-1.791
  for(const x of [rear,front]){
    const rotor=group(wheels,null,x,base,0)
    mesh(rotor,dark,new T.TorusGeometry(.336,.087,10,49))
    annulus(rotor,mint,.215,.303,.126)
    cyl(rotor,pink,.109,.143,0,0,0,19)
    for(let i=0;i<6;i++){
      const a=i*tau/6
      bar(rotor,mint,.043,[.099*cos(a),.099*sin(a),0],[.231*cos(a+.167),.231*sin(a+.167),0])
    }
    for(const s of [-1,1]){
      cyl(rotor,silver,.077,.106,0,0,s*.211,13)
      cyl(rotor,dark,.039,.081,0,0,s*.251,6)
    }
  }
  // A rounded deck and raised rear guard.
  const shape=new T.Shape()
  shape.moveTo(-1.229,-.339)
  shape.lineTo(1.079,-.339)
  shape.quadraticCurveTo(1.414,-.339,1.414,0)
  shape.quadraticCurveTo(1.414,.339,1.079,.339)
  shape.lineTo(-1.229,.339)
  shape.quadraticCurveTo(-1.47,0,-1.229,-.339)
  plate(deck,pink,shape,.143,0,base+.0075,.0475,.024).rotation.x=PI/2
  box(deck,dark,2.257,.03,.578,.017,base+.041,0)
  for(let j=-6;j<=6;j++)box(deck,silver,.036,.014,.471,.175*j,base+.062,0)
  for(const s of [-1,1]){
    bar(deck,pink,.064,[1.09,base-.043,s*.183],[rear,base,s*.182])
    bar(deck,mint,.023,[-1.196,base-.043,s*.368],[1.123,base-.043,s*.368])
    bar(joint,silver,.066,[front,base,s*.172],[front+.053,base+.607,s*.164])
    bar(joint,pink,.096,[-1.094,base,s*.162],[-1.654,-1.057,s*.162])
    bar(joint,dark,.069,[front+.053,base+.609,s*.164],[-1.655,-1.044,s*.164])
    path(deck,silver,u=>[rear+.473*cos(.696+2.17*u),base+.473*sin(.696+2.17*u),s*.109],.019,21)
  }
  const guard=metal(0xff5f7a)
  guard.side=T.DoubleSide
  surface(deck,guard,(u,v)=>[rear+.477*cos(.696+2.17*u),base+.477*sin(.696+2.17*u),.219*(v-.5)],32,2)
  cyl(joint,dark,.177,.519,-1.665,-1.033,0)
  cyl(joint,yellow,.113,.553,-1.665,-1.033,0)
  cyl(joint,silver,.051,.585,-1.665,-1.033,0,6)
  bar(joint,dark,.049,[-1.616,-1.087,.264],[-1.441,-1.291,.264])
  stem.position.set(-1.665,-1.033,0)
  cyl(stem,mint,.116,2.283,0,1.178,0,19,'y')
  cyl(stem,silver,.073,1.169,0,2.865,0,19,'y')
  for(const y of [.286,.407,2.197,2.326,3.38])cyl(stem,dark,.124,.061,0,y,0,20,'y')
  for(let j=0;j<4;j++)bead(stem,dark,.019,0,2.641+.153*j,.071,8)
  cyl(stem,silver,.089,1.896,0,3.472,0)
  for(const s of [-1,1]){
    cyl(stem,dark,.115,.576,0,3.472,.687*s)
    for(let i=0;i<9;i++)cyl(stem,i===0?pink:dark,.124,.029,0,3.472,s*(.417+.063*i),18)
    cyl(stem,pink,.113,.053,0,3.472,s*.979)
  }
  function update(t=0,id=''){
    const phase=max(0,min(1,1.122-1.719*cos(.819*t)))
    const fold=id==='stem'||id==='deck'||id==='wheels'?0:phase*phase*(3-2*phase)
    stem.rotation.z=-.107-1.453*fold
  }
  function view(id){
    if(id==='hinge')return {center:[-1.675,-1.257,0],span:2.724,yaw:-.537,pitch:.184}
    if(id==='wheels'||id==='deck')return {center:[0,-1.657,0],span:5.658,yaw:.428,pitch:.73}
    return {center:[-.012,.152,0],span:6.224,pitch:.288,yaw:-.517}
  }
  update()
  return {root,targets,update,view}
}
