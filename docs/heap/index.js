import {exhibit} from '../lib/exhibit.js'
import {bar,box,metal,ink,sky,cyl,casework,graphite,brass,nickel,numeral} from '../lib/digital.js'
// Add a new key in the first open slot, then restore max-heap order.
export function swim(heap,key){
  const a=[...heap,key],frames=[a.slice()]
  let i=a.length-1
  while(i>0){
    const j=(i-1)>>1
    if(a[j]>=a[i])break
    ;[a[i],a[j]]=[a[j],a[i]]
    frames.push(a.slice())
    i=j
  }
  return frames
}
export function create(){
  const w=exhibit([0,-.67,0,8.52,6.8,.19,.18])
  w.interval=1.76
  const top=w.detail('maximum',[0,2,0],[0,1,0,6.3,3.78,.31,.26])
  const tree=w.detail('swim',[2,-.1,0],[1,0,0,6.62,5.84,-.22,.21])
  const slots=w.detail('array',[0,-3.47,.25],[0,-3.4,0,7.69,2.58,.13,.34])
  const p=[[0,2,0],[-2,0,0],[2,0,0],[-3,-1.89,0],[-1,-1.89,0],[1,-1.89,0],[3,-1.89,0]]
  const states=swim([8,6,7,2,4,1],9)
  const blue=metal(sky)
  box(slots,casework,7.16,1.23,.7,0,-3.48,0)
  p.forEach(([x,y,z],i)=>{
    const parent=i?tree:top
    if(i)bar(tree,nickel,.065,p[i],p[(i-1)>>1])
    const rim=cyl(parent,blue,.722,.58,x,y,z)
    cyl(parent,graphite,.563,.65,x,y,z)
    const num=numeral(parent,x,y,.347,.505)
    const cell=box(slots,blue,.88,1.047,.091,i-3,-3.48,.375)
    const below=numeral(slots,i-3,-3.48,.439,.509,ink(0xffffff),casework)
    w.motion.push(t=>{
      const a=states[Math.min(states.length-1,Math.floor(t/w.interval)%(states.length+1))]
      num(a[i]);below(a[i])
      rim.material=cell.material=a[i]===9?brass:blue
    })
  })
  return w
}
