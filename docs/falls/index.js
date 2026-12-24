import {exhibit} from '../lib/exhibit.js'
import {box,metal,path,bead} from '../lib/forms.js'
import {blue,cyan,ivory} from '../lib/kinetics.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0,.26,0,8.29,7.05,.48,.38])
  const ledge=w.detail('lip',[-1,1.74,1.21],[-1.73,1.61,0,4.91,3,.52,.47])
  const cut=w.detail('notch',[-1.15,.74,1.13],[-1,.41,0,4.57,4.55,.64,.24])
  const pool=w.detail('pool',[1.27,-1.39,.81],[1.31,-1.35,0,5.73,3.69,.46,.61])
  const hard=metal(0x794948),sand=metal(0xc18554),silt=metal(0xf0ba76)
  box(pool,hard,7.23,.647,2.82,0,-2.06,0)
  for(let i=0;i<12;i++){
    const end=-.96+.33*cos(i*.42)
    box(cut,i%3?sand:silt,3.61+end,.27,2.81,(end-3.61)*.5,-1.62+i*.27,0)
  }
  box(ledge,hard,3.82,.452,2.84,-1.704,1.724,0)
  box(ledge,metal(0x75ab51),3.53,.083,2.83,-1.84,1.991,0)
  box(ledge,blue,3.88,.176,1.52,-1.676,2.082,0)
  for(let i=0;i<13;i++){
    const at=u=>[.176+(1.26+.051*cos(i))*u,2.075-3.503*u*u,(i-6)*.116]
    path(pool,i%3?blue:cyan,at,.074,38)
    for(let j=0;j<2;j++){
      const dot=bead(pool,ivory,.064,0,0,0,10)
      w.motion.push(t=>dot.position.set(...at((t*1.18+j*.5+.117*i)%1)))
    }
  }
  box(pool,blue,4.19,.344,2.73,1.464,-1.557,0)
  for(let j=0;j<58;j++){
    const theta=j*2.4
    const b=bead(pool,j%4?ivory:cyan,.071+.071*(j%6)/6,0,0,0,10)
    w.motion.push(t=>{
      const a=(t*1.68+.652*j)%1
      b.position.set(1.48+.617*a*cos(theta),-1.372+1.39*a*(1-a),1.02*a*sin(theta))
    })
  }
  for(let i=0;i<8;i++)bead(cut,i%2?sand:hard,.237+.041*(i%3),-.21+.328*cos(i),-1.279+.173*cos(i*3),.331*(i-3.5),10)
  return w
}
