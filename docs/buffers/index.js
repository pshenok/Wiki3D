import {exhibit} from '../lib/exhibit.js'
import {metal,graphite,casework,brass,box,bar,group,ink,light,numeral,sky,coral,gold,mint} from '../lib/digital.js'
export function create(){
  const w=exhibit([0,.21,0,9.35,6.54,-.29,.26])
  w.interval=1.36
  const feed=w.detail('input',[0,2.45,0],[0,2.27,0,6.56,2.43,-.33,.28])
  const stack=w.detail('stack',[-2.84,-.47,0],[-2.57,-.19,0,3.99,6.54,.41,.21])
  const queue=w.detail('queue',[2.2,-.87,0],[1.73,-1.13,0,5.92,3.1,.34,.2])
  function crate(p,x,y,n){
    const g=group(p,null,x,y,0)
    box(g,metal([coral,sky,gold,mint][n-1]),.89,.83,.91,0,0,0)
    numeral(g,0,0,.475,.364,ink(0xffffff),graphite)(n)
    return g
  }
  box(feed,casework,4.71,.14,1.27,0,1.98,0)
  box(stack,casework,1.65,.27,1.63,-2.79,-2.32,0)
  for(const s of [-1,1]){
    bar(stack,brass,.057,[-2.79+s*.579,-2.24,.48],[-2.79+s*.579,1.49,.48])
    box(queue,brass,5.19,.126,.089,1.7,-1.88,.59*s)
  }
  box(queue,casework,5.16,.248,1.29,1.71,-2.14,0)
  for(let i=0;i<4;i++){
    const n=i+1,b=crate(feed,i-1.5,2.47,n)
    const a=crate(stack,-2.79,-1.743+i*.919,n)
    const q=crate(queue,3.331-i*1.083,-1.585,n)
    w.motion.push(t=>{
      const k=Math.floor(t/w.interval)%9
      b.visible=k<i+1
      a.visible=k>i&&k<8-i
      q.visible=k>i&&k<5+i
      q.position.x=3.331-1.083*(i-Math.max(0,k-4))
    })
  }
  return w
}
