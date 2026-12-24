import {collection,bead,bar,metal} from '../lib/forms.js'
const {sin,sqrt}=Math
const carbon=metal(0x487099),hydrogen=metal(0xf5faff),bond=metal(0x94bbcf)
export function create(){
  return collection([['cis',0],['trans',1],['geminal',2]],(g,mode)=>{
    const chlorine=metal(0x6ed451)
    for(const s of [-1,1]){
      const c=[.578*s,0,0]
      bead(g,carbon,.268,...c,24)
      bar(g,bond,.057,[-.58,s*.104,0],[.58,s*.104,0])
      for(const y of [-1,1]){
        const cl=mode===0?y===1:mode===1?y===s:s===-1
        const r=cl?1.21:.88,end=[s*(.578+r*.5),y*r*sqrt(3)/2,0]
        bar(g,bond,.058,c,end)
        bead(g,cl?chlorine:hydrogen,cl?.321:.176,...end,24)
      }
    }
    return t=>g.rotation.x=.54*sin(t*.84)
  },3.31)
}
