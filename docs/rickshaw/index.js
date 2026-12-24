import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {group,paint,cyl,box,bar,trim,dark,brass} from '../gears/parts.js'
import {path} from '../lib/forms.js'

export function create(){
  const w=exhibit([.71,1.904,0,7.68,6.03,.641,.289])
  const wheels=w.detail('wheels',[-1.492,1.32,1.156],[-1.492,1.32,.987,3.51,3.538,-.111,.069])
  const seat=w.detail('seat',[-1.956,2.683,.305],[-1.5,2.755,0,3.415,3.746,.98,.22])
  const shafts=w.detail('shafts',[2.91,1.494,.672],[2.06,1.428,0,5.652,3.285,.612,.684])
  const red=paint(0xb72d23,.14),black=paint(0x302735,.237),oak=paint(0xbd6b2a,.122)
  cyl(wheels,dark,.112,2.83,-1.492,1.32,0)
  for(const d of [-1,1]){
    const z=d*1.231
    const g=group(wheels,null,-1.492,1.32,z)
    trim(g,black,1.25,.076)
    trim(g,oak,1.17,.055)
    cyl(g,brass,.224,.299)
    cyl(g,red,.155,.338)
    for(let i=0;i<10;i++)box(g,oak,2.306,.047,.052).rotation.z=i*Math.PI/10
    w.motion.push(t=>{g.rotation.z=-t*.647})
    path(shafts,red,t=>[-2.4+6.743*t,1.63-.32*Math.sin(Math.PI*t),d*(.817-.201*t)],.079,36)
    bar(shafts,brass,.09,[3.877,1.56,d*.63],[4.399,1.64,d*.614])
    box(seat,red,1.573,.572,.126,-1.632,2.296,d*.855)
    bar(seat,brass,.055,[-2.436,2.619,d*.855],[-.796,2.619,d*.855])
    for(let i=0;i<4;i++)bar(seat,oak,.036,[-2.287,2.488,d*.895],[-2.627+.622*i,4.156+.218*Math.sin(i),d*.948])
    path(seat,dark,t=>[-2.39+1.818*t,1.666-.339*Math.sin(t*Math.PI),d*.761],.085)
    box(seat,red,.12,.653,.162,-.47,1.485,d*.744)
  }
  box(seat,oak,1.786,.326,1.683,-1.651,1.808,0)
  box(seat,black,1.673,.222,1.592,-1.599,2.008,0)
  box(seat,red,1.159,.093,1.658,-.139,1.132,0)
  box(seat,black,.236,1.585,1.754,-2.391,2.598,0).rotation.z=.13
  for(let i=0;i<17;i++){
    const t=i/16
    box(seat,black,.146,.096,2.062,-2.666+t*2.033,4.176+.228*Math.sin(Math.PI*t),0).rotation.z=.332*Math.cos(t*Math.PI)
  }
  box(seat,black,.114,1.531,2.042,-2.66,3.448,0)
  return w
}
