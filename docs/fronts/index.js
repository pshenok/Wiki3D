import {T,box,metal,mesh,paint,exhibit,cloud,trace,amber,cool} from '../lib/weather.js'
export function create(){
  const w=exhibit([0,.21,0,8.29,6.4,.34,.24])
  const red=paint(0xe16b58,.13,.47),blue=paint(0x357ace,.13,.47)
  const land=metal(0x445c60)
  function part(id,y,coords){
    const g=w.detail(id,[0,y,.78],[0,y,0,6.72,3.01,.52,.19])
    const slice=(p,m)=>{
      const s=new T.Shape()
      p.forEach(([x,h],i)=>i?s.lineTo(x,h):s.moveTo(x,h))
      s.closePath()
      mesh(g,m,new T.ExtrudeGeometry(s,{depth:1.46,bevelEnabled:false}),0,y-.53,-.73)
    }
    box(g,land,6.13,.12,1.57,0,y-.59,0)
    slice([[3,0],[3,1.06],...coords],blue)
    slice([[-3,0],[-3,1.06],...coords],red)
    return g
  }
  const cold=part('cold',2.54,[[.48,1.06],[-.39,.48],[-.66,0]])
  const warm=part('warm',.16,[[2.33,1.06],[-1.55,0]])
  const still=part('stationary',-2.19,[[.49,1.06],[-.57,0]])
  trace(w,cold,cool,u=>[2.79-2.79*u,2.27,.77],3)
  trace(w,warm,amber,u=>[-2.79+3.35*u,.08+.52*u,.77],3)
  for(const s of [-1,1])trace(w,still,s>0?cool:amber,u=>[1.25*s,-2.16,s*(u*1.29-.645)],2)
  cloud(cold,-.4,3.07,0,.84,.62,.36,1,14)
  cloud(warm,.73,.69,0,1.98,.17,.45,0,22)
  cloud(still,0,-1.66,0,1.12,.29,.43,1,15)
  return w
}
