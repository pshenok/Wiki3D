import {scene,TAU} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI,sqrt,abs}=Math
export function create(){
  const w=exhibit([0,0.28,0,5.57,7.49,0.43,0.25])
  const {group,oval,tube,sheet,batch}=scene()
  const eyes=w.detail('eyes',[1.06,-.71,.83],[1.06,-.71,.83,3.71,3.71,0.31,0.22])
  const crown=w.detail('crown',[0,2.24,0],[0,2.24,0,4.77,4.77,0.31,0.22])
  const base=w.detail('base',[0,-2.38,.57],[0,-2.38,.57,4.31,4.31,0.31,0.22])

  oval(eyes,[0,-.626,0],[1.43,2.011,1.43],0xc2721b,33)
  for(let i=0;i<128;i++){
    const a=i*2.4,y=(i-64)/71,d=1.396*sqrt(1-y*y)
    const g=group(eyes,[d*cos(a),-.626+1.99*y,d*sin(a)])
    g.rotation.order='YXZ'
    g.rotation.y=PI/2-a
    g.rotation.x=-.63*y
    oval(g,[0,0,0],[.338,.368,.247],i%2?0xffad29:0xf79313,12)
    oval(g,[0,0,.223],[.158,.144,.057],0x955026,9)
    oval(g,[0,-.118,.243],[.098,.132,.058],0x9b9f27,10)
  }
  for(let j=0;j<34;j++){
    const a=j*2.4,r=1.9-1.52*j/34,h=.67+2.01*j/34
    sheet(crown,18,6,(u,v)=>{
      const d=r*u,e=(2*v-1)*.298*(1-u**3)
      return [d*cos(a)+e*sin(a),.97+h*u+.28*sin(PI*u)+.128*abs(e),d*sin(a)-e*cos(a)]
    },j%3?0x58983a:0x95be3f)
  }
  tube(base,[[0,-3.08,0],[0,-2.04,0]],.39,0x639034,6,14)
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    oval(base,[.963*cos(a),-2.413,.963*sin(a)],[.88,.117,.256],0x71a536).rotation.y=-a
  }
  for(const g of Object.values(w.targets))batch(g)
  return w
}
