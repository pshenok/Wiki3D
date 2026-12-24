import {box,metal,ink,bead,tau,path,cyl,exhibit,amber,cool,grass} from '../lib/weather.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0,1.36,0,7.95,5.32,.28,.26])
  w.interval=5.5
  const land=w.detail('land',[1.74,.16,.47],[1.65,.65,0,4.44,3.44,.33,.31])
  const ocean=w.detail('water',[-2.23,.12,.42],[-1.58,.6,0,4.63,3.43,.16,.36])
  const air=w.detail('flow',[-.52,2.91,.5],[0,1.81,0,6.72,4.73,.21,.15])
  box(land,metal(0xb1845e),3.45,.63,3.69,1.725,-.251,0)
  box(land,metal(grass),3.45,.088,3.7,1.725,.087,0)
  box(ocean,metal(0x176cb4),3.45,.56,3.69,-1.725,-.291,0)
  for(let i=0;i<9;i++)path(ocean,ink(0x89deff),u=>[-3.27+3.09*u,.021,-1.63+i*.395+.075*sin(u*22)],.013,41)
  for(let i=0;i<16;i++)cyl(land,metal(i%2?0x276940:0x338964),.154,.48+i%3*.13,.57+i%4*.672,.31,1.42-.93*Math.floor(i/4),7,'y',0)
  const sun=bead(air,ink(0xffc856),.357,2.84,3.35,-.48,22)
  const moon=bead(air,metal(0xa8cbe4),.27,2.84,3.35,-.48,22)
  const loop=u=>[2.34*cos(tau*u),1.74+1.17*sin(tau*u),.42]
  path(air,ink(0xc0ebff,.55),loop,.028,70,true)
  const dots=Array.from({length:12},()=>bead(air,ink(0xffffff),.099,0,0,0,13))
  w.motion.push(t=>{
    const day=Math.floor(t/w.interval)%2===0
    sun.visible=day;moon.visible=!day
    dots.forEach((dot,i)=>{
      const u=(i/12+(day?1:-1)*(t%w.interval)/w.interval)
      dot.position.set(...loop(u))
      dot.material.color.setHex(sin(tau*u)>0?amber:cool)
    })
  })
  return w
}
