import {bar,box,bead,frosted,sky} from '../lib/forms.js'
import {brass,steel,dark} from '../gears/parts.js'
import {cyan,ivory,blue} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=1.67
// Unfold each elastic reflection to a straight path, then fold back into the box.
function bounce(x,v,t,r){
  const a=((x+r+v*t)%(4*r)+4*r)%(4*r)
  return {pos:r-Math.abs(2*r-a),v:a<2*r?v:-v}
}
export function state(t){
  const q=t/interval%4,open=q>=.25,elapsed=Math.max(0,(q-.25)*interval)
  const particles=Array.from({length:24},(_,j)=>{
    const a=bounce(-2.797+(7*j%24)*.113,j?(-1)**j*(.69+.081*(j%11)):1.392,elapsed,2.908)
    const b=bounce((j%6-2.5)*.416,Math.sin(1.96*j+.94)*.812,elapsed,1.216)
    const c=bounce(.398*Math.cos(j*1.87),.386*Math.cos(.99*j),elapsed,.604)
    return {x:a.pos,y:b.pos,z:c.pos,square:a.v*a.v+b.v*b.v+c.v*c.v}
  })
  const energy=particles.reduce((sum,p)=>sum+p.square/2,0)
  return {open,particles,energy,volume:open?2:1}
}
export function create(){
  const w=exhibit([0,0,0,6.94,4.93,.077,.159])
  w.interval=interval
  const wall=w.detail('wall',[-.13,2.03,0],[0,.57,0,6.86,3.86,.205,.24])
  const room=w.detail('room',[3.1,1.78,.636],[0,.57,0,6.88,3.67,-.239,.247])
  const energy=w.detail('energy',[1.61,-1.927,.268],[0,-.121,0,6.72,4.87,0,.127])
  const y=.478
  const glass=frosted(sky,.084)
  for(const sign of [-1,1]){
    const p=sign<0?wall:room
    box(p,glass,3.051,2.684,1.48,1.531*sign,y,0)
    for(const dy of [-1,1]){
      box(p,dark,3.127,.205,1.65,1.565*sign,y+dy*1.463,0)
      for(const z of [-.78,.78])bar(p,steel,.046,[0,y+dy*1.36,z],[sign*3.077,y+dy*1.36,z])
    }
    for(const z of [-.782,.782])bar(p,steel,.072,[sign*3.077,y-1.36,z],[sign*3.077,y+1.36,z])
  }
  const barrier=box(wall,brass,.112,2.731,1.552,0,y,0)
  barrier.name='partition'
  for(const dy of [-1,1])box(wall,brass,.269,.243,1.704,0,y+dy*1.46,0)
  const initial=state(0).energy
  box(energy,dark,5.716,.603,.503,0,-1.812,0)
  const strip=box(energy,blue,1,.315,.17,0,-1.812,.241)
  strip.name='kinetic'
  for(let i=-2;i<=2;i++)box(energy,ivory,.047,.118,.087,i*1.325,-1.589,.256)
  const dots=state(0).particles.map((p,j)=>{
    const ball=bead(w.root,j?cyan:brass,j?.096:.144,0,0,0,14)
    ball.name='particle'+j
    return ball
  })
  w.motion.push((t,id)=>{
    const s=state(t)
    barrier.visible=!s.open
    energy.visible=!id||id==='energy'
    strip.scale.x=5.3*s.energy/initial
    s.particles.forEach(({x,y:dy,z},i)=>dots[i].position.set(x,y+dy,z))
  })
  w.update()
  return w
}
