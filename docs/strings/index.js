import {collection,metal,bead,bar,sky,coral,aqua,gold,tau} from '../lib/forms.js'
export function create(){
  return collection([
    ['first',1,sky],['second',2,gold],['third',3,coral],['fourth',4,aqua]
  ],(g,n,c)=>{
    const wire=metal(c),frame=metal(0x6588a4),fixed=metal(0xfff8e9)
    for(const x of [-1.29,1.29])bar(g,frame,.064,[x,-1.04,0],[x,1.04,0])
    bar(g,frame,.064,[-1.29,-1,0],[1.29,-1,0])
    for(let j=0;j<=n;j++)bead(g,fixed,.087,2.58*j/n-1.29,0,0,14)
    const markers=Array.from({length:95},(_,i)=>bead(g,wire,.039,2.58*(i+1)/96-1.29,0,0,9))
    return t=>{
      const a=.86*Math.cos(n*.83*t)
      markers.forEach((p,i)=>p.position.y=a*Math.sin(n*Math.PI*(i+1)/96))
    }
  },3.1)
}
