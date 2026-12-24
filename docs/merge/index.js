import {exhibit} from '../lib/exhibit.js'
import {box,group,metal,ink,sky,aqua,casework,brass,nickel,numeral,smooth} from '../lib/digital.js'
export function combine(a,b){
  const picks=[]
  let i=0,j=0
  while(i<a.length||j<b.length){
    if(j===b.length||i<a.length&&a[i]<=b[j])picks.push([0,i,a[i++]])
    else picks.push([1,j,b[j++]])
  }
  return picks
}
export function create(){
  const w=exhibit([0,0,0,9.7,5.7,.26,.38])
  w.interval=1.32
  const a=w.detail('left',[-2.33,1.2,-.65],[-2.17,1.12,-.76,5.45,3.19,.33,.38])
  const b=w.detail('right',[2.33,1.2,-.65],[2.17,1.12,-.76,5.45,3.19,-.33,.38])
  const out=w.detail('output',[0,-1.76,.82],[0,-1.49,.94,8.96,3.46,.22,.41])
  const runs=[[1,4,6,9],[2,3,6,8]],order=combine(...runs)
  box(a,casework,4.28,.29,1.44,-2.31,.84,-.92)
  box(b,casework,4.28,.29,1.44,2.31,.84,-.92)
  box(out,casework,8.47,.32,1.61,0,-1.79,.94)
  for(let i=0;i<8;i++)box(out,nickel,.906,.085,1.15,i-3.5,-1.62,.94)
  order.forEach(([side,index,value],i)=>{
    const tile=group(side?b:a)
    const color=metal(side?aqua:sky)
    const boxMesh=box(tile,color,.9,1.22,.82)
    numeral(tile,0,0,.439,.551,ink(0xffffff),casework)(value)
    w.motion.push(t=>{
      const phase=t/w.interval%9-i,u=smooth(Math.max(0,Math.min(1,(phase-.17)/.69)))
      const x0=(side?2.31:-2.31)+index-1.5
      tile.position.set(x0+(i-3.5-x0)*u,1.63-2.59*Math.max(0,2*u-1)+.21*Math.sin(Math.PI*u),-.92+1.86*Math.min(1,2*u))
      if(tile.parent!==(u===1?out:side?b:a))(u===1?out:side?b:a).add(tile)
      boxMesh.material=phase>=0&&phase<.69?brass:color
    })
  })
  return w
}
