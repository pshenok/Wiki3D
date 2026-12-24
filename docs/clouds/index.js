import {ink,path,exhibit,cloud,field} from '../lib/weather.js'
const {sin}=Math
export function create(){
  const w=exhibit([0,2.81,0,6.64,7.27,.37,.19])
  field(w.root,2.57)
  const high=w.detail('cirrus',[-1.1,5.1,0],[0,5.2,0,5.7,2.9,.13,.21])
  const puff=w.detail('cumulus',[.51,3.1,0],[0,3.13,0,5,3.29,.32,.1])
  const deck=w.detail('stratus',[-.82,1.23,.43],[0,1.2,0,5.59,2.34,.27,.1])
  cloud(deck,.04,.95,0,2.08,.39,1.43,1,52)
  cloud(puff,-.36,2.61,0,1.52,1.38,1)
  cloud(puff,1.26,2.61,-.22,.63,.62,.69,0,16)
  for(let i=0;i<9;i++){
    const f=u=>[4.24*u-2.16,5.16+.27*sin(u*5+i*.09)+.018*i+.42*u**4,.13*i-.6]
    path(high,ink(i%2?0xe6f7fd:0xb0dbff),f,.02+i%3*.01,30)
  }
  w.motion.push(t=>{high.position.x=.21*sin(t*.3);puff.position.x=.117*sin(t*.37)})
  return w
}
