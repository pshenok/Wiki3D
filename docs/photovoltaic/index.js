import {exhibit} from '../lib/exhibit.js'
import {bar,box,group,metal,bead,nickel,light} from '../lib/digital.js'
import {white,amber} from '../lib/electrical.js'
export function create(){
  const w=exhibit([0,.64,0,8.73,7.15,.47,.64])
  const bulk=w.detail('absorber',[-2.16,-.28,1.96],[0,-.45,0,7.17,4.67,.72,.34])
  const grid=w.detail('contacts',[1.17,.19,-.93],[0,.16,0,6.69,5.41,.31,.92])
  const sun=w.detail('light',[-.86,2.37,.37],[-.67,1.52,0,6.62,5.44,.4,.32])
  box(bulk,metal(0x123491),5.56,.52,4.49,0,-.33,0)
  box(bulk,metal(0x2066d3),5.56,.098,4.49,0,-.016,0)
  box(grid,nickel,5.52,.099,4.42,0,-.645,0)
  for(const x of [-1.22,1.22])box(grid,nickel,.173,.073,4.49,x,.102,0)
  for(let i=-7;i<=7;i++)box(grid,white,5.49,.041,.045,0,.061,i*.292)
  for(let i=0;i<10;i++){
    const g=group(sun,null,(i%5-2)*1.04,.1,i<5?.723:-1.021)
    const at=h=>[-h*.36,h,0]
    bar(g,amber,.031,at(.21),at(3.14))
    const particle=bead(g,amber,.102)
    w.motion.push(t=>particle.position.set(...at(3.11*(1-(t*.61+i*.33)%1))))
  }
  for(let j=-3;j<=3;j++){
    const dot=bead(grid,light,.076)
    w.motion.push(t=>dot.position.set(1.22*((t*.83+j*.29+3)%1),.145,.584*j))
  }
  return w
}
