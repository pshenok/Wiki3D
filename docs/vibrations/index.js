import {collection,bead,bar,metal} from '../lib/forms.js'
const {sin}=Math
const carbon=metal(0x487099),bond=metal(0x94bbcf)
export function create(){
  return collection([['symmetric',0],['asymmetric',1],['bend',2]],(g,mode)=>{
    const c=bead(g,carbon,.238,0,0,0,24)
    const o=[-1,1].map(s=>({
      s,atom:bead(g,metal(0xff5341),.276,s,0,0,24),
      rods:[-1,1].map(y=>bar(g,bond,.039,[0,y*.081,0],[1,y*.081,0]))
    }))
    return t=>{
      const d=.121*sin(4*t),f=-32*d/12
      c.position.set(mode===1?f:0,mode===2?f:0,0)
      for(const {s,atom,rods} of o){
        atom.position.set(s*(.969+(mode===0?d:0))+(mode===1?d:0),mode===2?d:0,0)
        const v=atom.position.clone().sub(c.position)
        rods.forEach((b,i)=>{
          b.position.copy(c.position).lerp(atom.position,.5)
          b.position.y+=(i-.5)*.162
          b.scale.y=v.length()
          b.quaternion.setFromUnitVectors(v.clone().set(0,1,0),v.clone().normalize())
        })
      }
      g.rotation.set(.25,.25,.18)
    }
  },3.1)
}
