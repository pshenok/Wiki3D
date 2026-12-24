import {exhibit} from '../lib/exhibit.js'
import {box,group,numeral,casework,brass,metal,ink,light,sky,coral,mint,gold,grape,aqua,smooth} from '../lib/digital.js'
export function create(){
  const w=exhibit([0,1.99,0,8.12,5.92,.4,.28])
  const line=w.detail('compare',[-2.4,.13,.34],[-.11,.68,0,7.86,3.9,.13,.26])
  const swap=w.detail('swap',[0,1.61,.24],[0,1.99,0,8.1,6,.21,.58])
  const end=w.detail('pass',[2.86,2.73,0],[1.46,2,0,5.86,5.71,.28,.26])
  w.interval=1.34
  const list=[4,1,6,3,5,2],frames=[]
  for(let stop=list.length-1;stop>0;stop--){
    for(let i=0;i<stop;i++){
      const exchange=list[i]>list[i+1]
      frames.push({order:list.slice(),i,exchange,stop})
      if(exchange)[list[i],list[i+1]]=[list[i+1],list[i]]
    }
  }
  frames.push({order:list,i:-3,exchange:false,stop:-1})
  const x=i=>(i-2.5)*1.144
  box(line,casework,7.42,.313,1.6,0,-.12,0)
  const tiles=Array.from({length:6},(_,i)=>box(line,brass,1.07,.073,1.35,x(i),.057,0))
  for(let n=1;n<=6;n++){
    const g=group(n===6?end:swap),h=n*.589+.581
    box(g,metal([sky,coral,mint,gold,grape,aqua][n-1]),.914,h,.858,0,h/2+.134,0)
    numeral(g,0,h-.33,.46,.37,ink(0xffffff),casework)(n)
    w.motion.push(t=>{
      const v=t/w.interval,{order,i,exchange,stop}=frames[Math.floor(v)%frames.length]
      const k=order.indexOf(n),direction=k===i?1:k===i+1?-1:0
      const u=smooth(Math.min(1,Math.max(0,((v%1)-.21)/.71)))
      const q=exchange?direction:0
      g.position.set(x(k+q*u),0,q*.956*Math.sin(Math.PI*u))
      tiles[k].material=k>stop?light:direction?brass:casework
    })
  }
  return w
}
