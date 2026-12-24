import {exhibit} from '../lib/exhibit.js'
import {bar,box,metal,bead,sky,aqua,casework,brass,dim,numeral} from '../lib/digital.js'
export const word=i=>i^(i>>1)
export function create(){
  const w=exhibit([0,.61,0,6.83,7.24,.59,.37])
  w.interval=1.18
  const cube=w.detail('axes',[-1.7,-1.7,1.7],[0,0,0,6.1,5.9,.55,.33])
  const walk=w.detail('cycle',[1.7,1.7,1.7],[0,0,0,6.2,6.09,.81,.51])
  const readout=w.detail('word',[0,3.42,0],[0,3.36,0,4.4,2.41,.09,.13])
  const point=n=>[1,2,4].map(b=>n&b?1.7:-1.7)
  const blue=metal(sky),on=metal(aqua),edges=[],corners=[]
  for(let i=0;i<8;i++){
    const p=point(i)
    corners.push(bead(cube,blue,.237,...p,24))
    for(const b of [1,2,4])if(!(i&b))bar(cube,dim,.044,p,point(i+b))
    edges.push(bar(walk,on,.084,point(word(i)),point(word((i+1)%8))))
  }
  box(readout,casework,3.28,1.49,.62,0,3.42,0)
  const lamps=[4,2,1].map((b,i)=>numeral(readout,(i-1)*1.016,3.42,.34,.655))
  w.motion.push(t=>{
    const i=Math.floor(t/w.interval)%8,n=word(i)
    corners.forEach((m,k)=>{m.material=k===n?brass:blue;m.scale.setScalar(k===n?1.62:1)})
    edges.forEach((m,k)=>m.material=k===i?brass:on)
    lamps.forEach((set,k)=>set((n>>(2-k))&1))
    walk.userData.anchor=point(n)
  })
  return w
}
