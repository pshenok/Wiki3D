import * as T from '../lib/three.module.min.js'
import {group,box,cyl,trim,annulus,plate,paint,brass,teal,steel,light,dark,tau} from '../gears/parts.js'
import {scene} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI,max,min}=Math
export function create(){
  const w=exhibit([.26,0,0,6.37,5.83,.61,.31])
  const rotor=w.detail('rotor',[-1.51,1.22,.24],[.24,0,0,6.12,5.47,0,0])
  const pads=w.detail('pads',[1.89,-.67,.44],[1.93,0,0,3.58,2.86,PI/2,0])
  const caliper=w.detail('caliper',[2.69,.37,.817],[2.14,0,0,3.73,2.81,-1.26,.23])
  const red=paint(0xe44431),disk=group(rotor)
  const {batch}=scene()
  const vanes=group(disk),hub=group(disk),studs=group(hub)
  hub.name='hub'
  disk.name='disc'
  // Drill matching holes through both faces in the spaces between vanes.
  const face=new T.Shape()
  face.absarc(0,0,2.44,0,tau,false)
  const bore=new T.Path()
  bore.absarc(0,0,1.078,0,tau,true)
  face.holes.push(bore)
  for(let i=0;i<16;i++)for(let j=0;j<3;j++){
    const a=tau*(2*i+.5)/32+.022*(j-1),r=1.551+j*.324
    const hole=new T.Path()
    for(let k=0;k<10;k++){
      const b=-tau*k/10
      const x=r*cos(a)+.046*cos(b),y=r*sin(a)+.046*sin(b)
      if(k===0)hole.moveTo(x,y)
      else hole.lineTo(x,y)
    }
    hole.closePath()
    face.holes.push(hole)
  }
  for(const sign of [-1,1]){
    plate(disk,steel,face,.161,0,0,.147*sign,0).name='rotor face'
    trim(disk,light,2.416,.017,0,0,sign*.227)
    trim(disk,dark,1.331,.014,0,0,sign*.227)
  }
  for(let i=0;i<32;i++){
    const a=i*tau/32
    box(vanes,dark,1.28,.103,.147,1.752*cos(a),1.752*sin(a),0).rotation.z=a
  }
  annulus(hub,dark,.578,1.121,.76)
  annulus(hub,teal,.37,.617,.915)
  for(let i=0;i<5;i++){
    const a=tau*i/5
    cyl(studs,i?steel:brass,.135,1,.861*cos(a),.861*sin(a),0,6)
  }
  batch(vanes)
  batch(studs)
  // Start at the beginning of the squeeze. Two steps bring the pads into contact.
  const phase=t=>(t+1)%7
  const white=new T.MeshBasicMaterial({color:0xffffff})
  const padMaterial=paint(0x372728,.08,.76)
  for(const s of [-1,1]){
    const block=group(pads)
    const pistons=group(block),arrow=group(block,null,2.45,0,s*.81)
    block.name=s>0?'front pad':'rear pad'
    pistons.name='pistons'
    arrow.name='squeeze'
    cyl(arrow,white,.038,.22,0,0,0)
    cyl(arrow,white,.123,.19,0,0,.195,18,'z',0)
    const shape=new T.Shape()
    shape.absarc(0,0,2.356,-.364,.364,false)
    shape.absarc(0,0,1.43,.364,-.364,true)
    shape.closePath()
    plate(block,padMaterial,shape,.139,0,0,.297*s).name='lining'
    plate(block,brass,shape,.079,0,0,.406*s)
    box(caliper,red,.766,1.83,.232,2.24,0,s*.941)
    for(const h of [-.439,.439]){
      cyl(pistons,steel,.298,.443,1.86,h,.66*s)
      cyl(caliper,red,.434,.338,1.86,h,.994*s)
      cyl(caliper,dark,.303,.047,1.86,h,1.175*s)
      cyl(caliper,steel,.142,.056,1.86,h,1.221*s,6)
    }
    w.motion.push((t,id)=>{
      pistons.visible=id!=='pads'
      const u=phase(t)
      arrow.visible=id==='pads'&&u>=1&&u<5
      arrow.rotation.y=(u>=4?s:-s)>0?0:PI
      block.position.z=s*.287*max(0,min(1,max(2-u,u-4)))
      if(s>0)pads.userData.anchor[2]=.402+block.position.z
    })
  }
  for(const h of [-.721,.721])box(caliper,red,.4,.41,2.11,2.661,h,0)
  box(caliper,red,.25,1.59,.44,2.704,0,0)
  batch(caliper)
  w.interval=.5
  w.motion.push((t,id)=>{
    caliper.visible=id!=='pads'
    rotor.visible=id!=='caliper'
    hub.visible=id!=='pads'
    const u=phase(t)
    // Brake, wait, then drive the wheel back up to speed for the next pass.
    disk.rotation.z=PI/2*(u<2?u:u<4?3-(4-u)**2/4:u<5?3:3+(u-5)**2/4)
  })
  w.update()
  return w
}
