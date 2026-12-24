import * as T from '../lib/three.module.min.js'
import {group,box,cyl,trim,annulus,plate,paint,brass,teal,steel,light,dark,charcoal,tau} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI,max,min}=Math
export function create(){
  const w=exhibit([.26,0,0,6.37,5.83,.61,.31])
  const rotor=w.detail('rotor',[-1.51,1.22,.24],[0,0,0,5.99,5.67,-.52,.35])
  const pads=w.detail('pads',[1.89,-.67,.44],[1.93,0,0,3.38,3.4,1.23,.34])
  const caliper=w.detail('caliper',[2.69,.37,.817],[2.3,0,0,3.65,3.41,.84,.23])
  const red=paint(0xe44431),disk=group(rotor)
  for(const sign of [-1,1]){
    annulus(disk,steel,1.078,2.44,.161,.147*sign)
    trim(disk,light,2.416,.017,0,0,sign*.227)
    trim(disk,dark,1.331,.014,0,0,sign*.227)
  }
  for(let i=0;i<32;i++){
    const a=i*tau/32
    box(disk,dark,1.28,.103,.147,1.752*cos(a),1.752*sin(a),0).rotation.z=a
  }
  annulus(disk,dark,.578,1.121,.76)
  annulus(disk,teal,.37,.617,.915)
  for(let i=0;i<5;i++){
    const a=tau*i/5
    cyl(disk,i?steel:brass,.135,1,.861*cos(a),.861*sin(a),0,6)
  }
  for(let i=0;i<17;i++){
    const a=tau*i/17
    for(let j=0;j<3;j++)cyl(disk,dark,.046,.463,(1.551+j*.324)*cos(a+.049*j),(1.551+j*.324)*sin(a+.049*j),0,12)
  }
  for(const s of [-1,1]){
    const block=group(pads)
    const shape=new T.Shape()
    shape.absarc(0,0,2.356,-.364,.364,false)
    shape.absarc(0,0,1.43,.364,-.364,true)
    shape.closePath()
    plate(block,charcoal,shape,.139,0,0,.299*s)
    plate(block,brass,shape,.079,0,0,.406*s)
    box(caliper,red,.766,1.83,.232,2.24,0,s*.941)
    for(const h of [-.439,.439]){
      cyl(block,steel,.298,.443,1.86,h,.66*s)
      cyl(caliper,red,.434,.338,1.86,h,.994*s)
      cyl(caliper,dark,.303,.047,1.86,h,1.175*s)
      cyl(caliper,steel,.142,.056,1.86,h,1.221*s,6)
    }
    w.motion.push(t=>{
      const u=t%7
      block.position.z=s*.287*max(0,min(1,max(2-u,u-4)))
      if(s>0)pads.userData.anchor[2]=.402+block.position.z
    })
  }
  for(const h of [-.721,.721])box(caliper,red,.4,.41,2.11,2.661,h,0)
  box(caliper,red,.25,1.59,.44,2.704,0,0)
  w.motion.push(t=>{
    const u=t%7
    // Brake, wait, then drive the wheel back up to speed for the next pass.
    disk.rotation.z=PI/2*(u<2?u:u<4?3-(4-u)**2/4:u<5?3:3+(u-5)**2/4)
  })
  return w
}
