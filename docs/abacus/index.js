import {exhibit} from '../lib/exhibit.js'
import {box,bar,cyl,bead,group,brass,nickel,metal} from '../lib/digital.js'
export function create(){
  const w=exhibit([0,0,0,8.75,5.03,-.34,.23])
  w.interval=1.8
  const top=w.detail('five',[-1.71,1.52,0],[-1,1.12,0,4.72,2.8,.29,.24])
  const bottom=w.detail('ones',[1.7,-.92,0],[1.4,-.89,0,4.72,3.62,.39,.17])
  const beam=w.detail('beam',[0,.654,.192],[0,.28,0,6.82,4.4,.27,.21])
  const rods=w.detail('places',[3.42,.23,0],[2,.03,0,4.33,5.07,.19,.18])
  const rose=metal(0x954331),ebony=metal(0x462925),amber=metal(0xf99535)
  for(const k of [-1,1]){
    box(w.root,ebony,8.29,.31,.64,0,k*2.24,0)
    box(w.root,ebony,.27,4.54,.65,k*4,0,0)
    box(w.root,rose,8.24,.091,.055,0,k*2.21,.318)
    for(const d of [-1,1])cyl(w.root,brass,.08,.08,4*d,k*2.231,.355,16)
  }
  box(beam,ebony,7.87,.21,.59,0,.672,0)
  for(const x of [-1.71,.855,3.42])bead(beam,nickel,.059,x,.672,.287,12)
  for(let j=0;j<9;j++){
    const x=3.42-j*.855
    bar(rods,brass,.036,[x,-2.14,0],[x,2.14,0])
    for(let i=0;i<5;i++){
      const g=group(i?bottom:top,null,x,0,0)
      const m=j%3?amber:rose
      for(const d of [-1,1])cyl(g,m,.361,.194,0,d*.103,0,14,'y',.139).rotation.x=d===1?0:Math.PI
      cyl(g,m,.357,.042,0,0,0,14,'y')
      w.motion.push(t=>{
        const value=[27,28,29,30,35,39,40,45,50,95,99,100][Math.floor(t/w.interval)%12]
        const digit=Math.floor(value/10**j)%10
        g.position.y=i===0?(digit>=5?.991:1.858):(i<=digit%5?.784-i*.433:-.121-i*.433)
      })
    }
  }
  return w
}
