import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {paint,mesh,bead,light,brass} from '../gears/parts.js'
export function create(){
  const w=exhibit([0,0,0,5.52,5.54,.28,.31])
  const seed=w.detail('seed',[0,0,.35],[0,0,0,1.6,1.68,.37,.22])
  const fast=w.detail('cloudy',[-1.536,.11,0],[-1.27,.54,0,2.44,2.58,-.13,.24])
  const wet=w.detail('clear',[1.85,0,0],[1.43,.51,0,2.4,2.57,.41,.174])
  const blue=paint(0x419fda,.11), frost=paint(0xc1e1fa,.09)
  const r=[.335,.741,1.12,1.405,1.693,2.005,2.25]
  bead(seed,brass,r[0],0,0,0,32)
  for(let i=1;i<r.length;i++){
    const p=i%2?wet:fast, m=i%2?blue:frost
    mesh(p,m,new T.RingGeometry(r[i-1],r[i],84))
    if(i===6){
      mesh(p,m,new T.SphereGeometry(r[i],48,32,Math.PI,Math.PI))
    }
    if(i%2===0){
      for(let j=0;j<66;j++){
        const a=j*2.401
        const d=r[i]-.05-(r[i]-r[i-1]-.1)*(j%7)/6
        bead(p,light,.024+.017*(j%3),d*Math.cos(a),d*Math.sin(a),.01,8)
      }
    }
  }
  for(let j=0;j<21;j++){
    const a=j*2.401
    const drop=bead(wet,blue,.069,0,0,0,12)
    w.motion.push(t=>{
      const s=(t*.7+j*.27)%1
      drop.position.set((2.62-.36*s)*Math.sin(a),(2.62-.36*s)*Math.cos(a),-.152)
      drop.scale.setScalar(1-s*s)
    })
  }
  return w
}
