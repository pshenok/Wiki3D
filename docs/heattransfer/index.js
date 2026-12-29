import {group,bar,bead,box,metal,frosted,sky} from '../lib/forms.js'
import {dark,brass,steel} from '../gears/parts.js'
import {red,blue,cyan} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

// Ideal steady gradient, a buoyant circulation cell and straight rays.
export function state(i,t){
  const f=i/8,q=1.35*t+i*2*Math.PI/14
  const warmth=1-f
  const y=-1.23+2.46*f
  const drift=(.018+.045*warmth)*Math.sin(13*t+i*4)
  const loop=[-.666*Math.cos(q),1.226*Math.sin(q),.11*Math.sin(2*q)]
  const ray=[.52*(i%3-1),-1.123+2.246*((t*.89+i/9)%1),0]
  return {warmth,y,drift,loop,ray}
}

export function create(){
  const w=exhibit([0,0,0,7.64,4.24,.11,.17])
  const parts=['conduction','convection','radiation'].map((key,i)=>{
    const x=(i-1)*2.55
    const p=w.detail(key,[x,i===1?-1.68:1.69,0],[x,0,0,3.21,4.24,.15,.14])
    for(const d of [-1,1]){
      box(p,dark,2.22,.19,1.55,x,1.705*d,0)
      box(p,d>0?blue:red,2.1,.172,1.47,x,1.523*d,0)
    }
    return group(p,null,x,0,0)
  })
  const [rod,fluid,gap]=parts
  const colors=[0xff572f,0xf57437,0xf98b42,0xffae61,0xf7d499,0xcde4d5,0x82deec,0x46bcfc,0x3691fc].map(metal)
  for(const x of [-.417,0,.417])for(const z of [-.21,.21]){
    bar(rod,steel,.032,[x,-1.42,z],[x,1.42,z])
    for(let i=0;i<9;i++){
      const atom=bead(rod,colors[i],.137,x,0,z,12)
      atom.name='site'+i
      w.motion.push(t=>{
        const s=state(i,t+x+z)
        atom.position.set(x+s.drift,s.y,z+.6*s.drift)
      })
    }
  }
  box(fluid,frosted(sky,.18),1.94,2.871,1.16,0,0,0)
  for(const x of [-.984,.984])for(const z of [-.58,.58])
    bar(fluid,steel,.029,[x,-1.43,z],[x,1.43,z])
  for(let i=0;i<14;i++){
    const parcel=bead(fluid,cyan,.12,0,0,0,16)
    parcel.name='parcel'+i
    w.motion.push(t=>{
      const [x,y,z]=state(i,t).loop
      parcel.position.set(x,y,z)
      parcel.material=x<0?red:cyan
    })
  }
  for(let i=0;i<9;i++){
    const ray=group(gap)
    ray.name='ray'+i
    bar(ray,brass,.035,[0,-.22,0],[0,.12,0])
    bead(ray,brass,.075,0,.12,0,12)
    w.motion.push(t=>ray.position.set(...state(i,t).ray))
  }
  w.update()
  return w
}
