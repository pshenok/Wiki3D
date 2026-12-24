import {collection,bead,bar,metal,tau} from '../lib/forms.js'
const {sin,cos,sqrt}=Math
const carbon=metal(0x487099),bond=metal(0x94bbcf)
export function create(){
  // The chair has alternating heights. Its axial direction is local Y.
  return collection([['chair',0],['boat',1],['flat',2]],(g,mode)=>{
    const ring=[]
    for(let i=0;i<6;i++){
      const a=i*tau/6
      const x=mode===0?sqrt(8)/3:mode===1&&i%3===0?5/6:1
      const y=mode===0?(-1)**i/6:mode===1?((i%3===0?2:-1)*sqrt(2)/9):0
      const p=[x*cos(a),y,sqrt(mode===2?1:8/9)*sin(a)]
      ring.push(p)
      bead(g,i%3===0?metal(0xffaf35):carbon,.227,...p,24)
    }
    ring.forEach((p,i)=>bar(g,bond,.076,p,ring[(i+1)%6]))
    return t=>g.rotation.set(.34+.23*sin(t*.83),.45*sin(t*.61),-.15)
  },2.94)
}
