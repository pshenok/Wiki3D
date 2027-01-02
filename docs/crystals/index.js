import {group,box,bar,bead,frosted,sky} from '../lib/forms.js'
import {brass,steel,dark,cyl,trim} from '../gears/parts.js'
import {red,cyan,ivory} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

function dial(p,x,y,r,divisions){
  const face=group(p,null,x,y,.3)
  face.scale.setScalar(r)
  cyl(face,dark,1,.2)
  trim(face,steel,.97,.07,0,0,.12)
  const angle=f=>Math.PI*(.67-1.34*f)
  for(let j=0;j<=divisions;j++){
    const a=angle(j/divisions)
    bar(face,ivory,.044,[-.64*Math.sin(a),.64*Math.cos(a),.14],[-.82*Math.sin(a),.82*Math.cos(a),.14],8)
  }
  const hand=group(face)
  hand.name='needle'
  bar(hand,red,.064,[0,-.11,.18],[0,.69,.18],8)
  bead(face,brass,.13,0,0,.2)
  return f=>hand.rotation.z=angle(f)
}

const step=3
const lerp=(a,b,u)=>a.map((v,k)=>v+(b[k]-v)*u)
const smooth=u=>(1-Math.cos(Math.PI*u))/2
const grid=i=>[(i%4-1.5)*.364,-1.281+.343*Math.floor(i/4),.102]
const floating=(i,t)=>{
  const a=i*2.046+t*Math.PI/3
  // The first twelve sites spread into the upper portion of the liquid.
  if(i<12)return [(i%4-1.5)*.592+.066*Math.sin(a),.531+.526*Math.floor(i/4)+.05*Math.cos(a),-.104+.173*Math.sin(a)]
  const side=i<18?-1:1
  return [side*(1.547+.218*Math.sin(a)),-1.083+((i-12)%6)*.525+.065*Math.sin(a),.264*Math.cos(a)]
}

export function state(t){
  const p=t/step%4,stage=Math.floor(p),u=p-stage
  const warm=[0,smooth(u),1,1-smooth(u)][stage]
  const sites=Array.from({length:32},(_,i)=>{
    if(i<8)return grid(i)
    if(i>=20)return floating(i-8,t)
    return lerp(grid(i),floating(i-8,t),warm)
  })
  // At saturation a pair of marked particles trades places and returns.
  // No particles are created, removed or faded out.
  const index=stage===2?7:19
  const exchange=stage%2?0:smooth(2*u)
  const a=sites[index],b=sites[28]
  const dz=.512*Math.sin(exchange*Math.PI)
  sites[index]=lerp(a,b,exchange)
  sites[28]=lerp(b,a,exchange)
  sites[index][2]+=dz
  sites[28][2]-=dz
  return {sites,warm,index,exchange,stage}
}

export function create(){
  const w=exhibit([0,.042,0,7.798,5.433,.059,.148])
  w.interval=step
  const solid=w.detail('crystal',[-1.708,-1.374,.216],[-1.023,-.47,0,4.518,3.245,.117,.174])
  const solvent=w.detail('solution',[-2.491,2.128,.681],[.067,.069,0,7.388,4.927,.098,.112])
  const scale=w.detail('scale',[2.303,-1.869,.16],[0,-.152,0,7.747,4.926,.105,.118])
  const x=-1.157
  box(scale,dark,7.417,.361,2.213,0,-2.136,0)
  box(scale,steel,4.929,.134,2.063,x,-1.499,0)
  box(scale,steel,1.556,.366,1.173,x,-1.767,0)
  // The liquid has a selectable back face. Leave visible grains pickable
  // through the transparent front of the vessel.
  box(w.root,frosted(sky,.188),4.387,3.486,1.78,x,.312,0)
  box(solvent,frosted(sky,.112),4.387,3.486,.018,x,.312,-.898)
  box(solvent,steel,4.583,.11,1.923,x,2.132,0)
  for(const d of [-1,1])for(const z of [-.912,.912])
    bar(solvent,steel,.034,[x+d*2.23,-1.47,z],[x+d*2.23,2.132,z])
  const meter=group(scale)
  const gauge=dial(meter,2.409,-.851,1.016,8)
  box(meter,steel,.226,1.122,.455,2.409,-1.527,0)
  box(solvent,ivory,.309,1.771,.14,2.421,1.298,0)
  const column=box(solvent,red,.147,1,.151,2.421,1,.139)
  column.name='temperature'
  bead(solvent,red,.242,2.421,.493,.175)
  for(const y of [.854,2.004])box(solvent,dark,.529,.056,.05,2.421,y,.262)
  const parts=Array.from({length:32},(_,i)=>{
    const g=group(i<20?solid:solvent)
    g.name='portion'+i
    bead(g,brass,.151)
    if(i===19||i===7||i===28)bead(g,i===28?cyan:ivory,.074,0,.025,.132,12)
    return g
  })
  w.motion.push((t,focus)=>{
    meter.visible=focus!=='crystal'
    const {sites,warm}=state(t)
    parts.forEach((g,i)=>{
      const owner=i<8||(i<20&&warm<.5)?solid:solvent
      if(g.parent!==owner)owner.add(g)
      g.position.set(x+sites[i][0],sites[i][1],sites[i][2])
    })
    column.scale.y=.361+1.15*warm
    column.position.y=.493+column.scale.y/2
    gauge(sites.length/48)
  })
  w.update()
  return w
}
