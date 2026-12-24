import {exhibit} from '../lib/exhibit.js'
import {metal,bar,cyl,box,graphite,brass,casework,numeral,ink,light,sky,aqua,gold} from '../lib/digital.js'
export function create(){
  const w=exhibit([0,0,0,9.16,6.05,.27,.31])
  w.interval=1.6
  const root=w.detail('root',[0,1.91,0],[0,1.11,0,6.38,3.94,.21,.16])
  const left=w.detail('less',[-2.11,0,.38],[-2,-.98,0,4.56,4.46,.38,.29])
  const right=w.detail('more',[2.11,0,.38],[2,-.94,0,4.56,4.54,-.22,.25])
  const match=w.detail('search',[1.05,-1.86,.35],[1,0,0,6.64,6.01,-.22,.25])
  const positions=[[0,1.88,-.53],[-2.16,0,0],[2.16,0,0],[-3.24,-1.84,.21],[-1.08,-1.84,.21],[1.08,-1.84,.21],[3.24,-1.84,.21]]
  const trail=[0,2,5]
  for(let i=0;i<7;i++){
    const [x,y,z]=positions[i],g=[root,left,right,left,left,match,right][i]
    if(i)bar(g,casework,.1,positions[i],positions[Math.floor((i-1)/2)])
    const ring=cyl(g,brass,.774,.48,x,y,z,40)
    cyl(g,metal(i===0?gold:g===left?sky:aqua),.695,.59,x,y,z,40)
    cyl(g,graphite,.539,.633,x,y,z,40)
    numeral(g,x,y,z+.356,.481)([4,2,6,1,3,5,7][i])
    w.motion.push(t=>{ring.material=trail[Math.floor(t/w.interval)%3]===i?inkActive:casework})
  }
  const inkActive=ink(0xffd052)
  return w
}
