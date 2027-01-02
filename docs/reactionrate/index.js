import {group,bar,bead,box} from '../lib/forms.js'
import {steel,brass,dark} from '../gears/parts.js'
import {ivory,red,blue,cyan,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

// Three equal masses in their center-of-mass frame. The same relative
// kinetic energy leaves as arrives. Only the third encounter exchanges bonds.
const step=1.6,bond=.749
export function state(i,t){
  const phase=t%(3*step),dt=Math.min(step,phase-step)
  const speed=i===1?1.028:2.056,energy=speed**2/3
  const facing=i!==0,product=dt>0&&facing&&energy>=1
  const d=Math.abs(dt)*speed
  const x=product?[-bond-d/3,-d/3,bond+2*d/3]:[-bond-2*d/3,d/3,bond+d/3]
  const incoming=phase<=step,active=phase<2*step
  const v=product?[-speed/3,2*speed/3]:[2*speed/3,-speed/3].map(k=>incoming?k:-k)
  return {x,energy,product,facing,v:active?v:[0,0]}
}

export function create(){
  const w=exhibit([0,0,0,7.65,5.21,.09,.132])
  w.interval=step
  for(const [i,key] of ['angle','energy','reaction'].entries()){
    const y=(1-i)*1.748
    const p=w.detail(key,[i===1?2.998:-2.998,y-.565,0],[0,y-.04,0,7.12,2.373,.081,.224])
    const row=group(p,null,0,y,0)
    box(row,dark,6.992,.146,.873,0,-.643,0)
    for(const x of [-3.463,3.463])box(row,steel,.12,.23,.936,x,-.602,0)
    for(let n=-4;n<=4;n++)box(row,steel,.047,.02,n?.209:.513,n*.728,-.561,.107)
    const atoms=[red,...(i===0?[blue,brass]:[brass,blue])].map((m,k)=>{
      const a=bead(row,m,.322,0,0,0,22)
      a.name=key+k
      return a
    })
    const stick=bar(row,ivory,.093,[-bond/2,0,0],[bond/2,0,0],14)
    stick.name=key+'bond'
    const directions=[red,cyan].map(m=>arrow(row,m,.734,.047))
    w.motion.push(t=>{
      const s=state(i,t)
      atoms.forEach((m,k)=>m.position.x=s.x[k])
      const k=s.product?0:1
      stick.position.x=(s.x[k]+s.x[k+1])/2
      directions.forEach((a,j)=>{
        a.visible=!!s.v[j]
        a.position.set(j?s.x[2]:s.x[0],.478,0)
        a.rotation.z=-Math.sign(s.v[j])*Math.PI/2
        a.scale.y=Math.max(.001,Math.abs(s.v[j]))
      })
    })
  }
  w.update()
  return w
}
