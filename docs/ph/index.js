import {group,box,bar,bead,frosted,sky} from '../lib/forms.js'
import {dark,steel} from '../gears/parts.js'
import {red,blue} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

// Concentration counters, not a molecular trajectory. Both colors use
// one symbol for 10^-8 mol/L in the dilute, 25 °C approximation.
const step=3
export function state(ph,t){
  const hydronium=10**(-ph),hydroxide=1e-14/hydronium
  const counts=[hydronium,hydroxide].map(c=>Math.round(c*1e8))
  const mix=(1-Math.cos(Math.PI*t/step))/2
  return {hydronium,hydroxide,counts,mix}
}
const place=(j,count,k,ph,mix)=>{
  const col=count===1?4.5:j%10,row=Math.floor(j/10)
  const sign=k?-1:1
  const x=(col-4.5)*.201
  const start=sign*(1.005+((count===100?4.5:0)-row)*.195)
  // Keep the minority counter in front while spreading out the rows.
  // Neutral counters pass one another at different depths.
  const y=count===1?0:count===10?sign*(j%2?-1.38:.472):
    sign*((4.5-row)*.346+(row<5?.143:-.143))
  const z=count===1?.475:mix*(count===10?sign*.358:.223*Math.sin(j*3.752+ph+k))
  return [x,start+mix*(y-start),z]
}
export function create(){
  const w=exhibit([0,0,0,8.05,5.09,.047,.116])
  w.interval=step
  for(const [i,key] of ['acid','neutral','base'].entries()){
    const x=(i-1)*2.63,ph=i+6
    const anchor=i===1?[-.499,-2.229,.565]:[x+(i-1)*.528,2.159,.394]
    const p=w.detail(key,anchor,[x/2,0,0,i===1?8.046:5.204,4.897,.064,.099])
    const g=group(p,null,x,0,0)
    box(g,dark,2.341,.163,1.494,0,-2.193,0)
    box(g,steel,2.333,.135,1.475,0,2.156,0)
    box(g,frosted(sky,.094),2.22,4.213,1.368)
    for(const dx of [-1.106,1.106])for(const z of [-.689,.689])
      bar(g,steel,.028,[dx,-2.121,z],[dx,2.121,z],8)
    const symbols=state(ph,0).counts.map((count,k)=>Array.from({length:count},(_,j)=>{
      const m=bead(g,k?blue:red,.082,0,0,0,10)
      m.name=key+'-'+k+'-'+j
      return m
    }))
    w.motion.push((t,focus)=>{
      g.visible=!(focus==='acid'&&i===2||focus==='base'&&i===0)
      const {mix}=state(ph,t)
      symbols.forEach((row,k)=>row.forEach((m,j)=>m.position.set(...place(j,row.length,k,ph,mix))))
    })
  }
  w.update()
  return w
}
