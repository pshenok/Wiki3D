import {box,frosted,sky} from '../lib/forms.js'
import {brass,steel,dark,cyl,trim} from '../gears/parts.js'
import {blue,ivory,cyan,red,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=2.05,clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>(1-Math.cos(Math.PI*clamp(x)))/2
// Equal mass increments, constant latent heat and heat capacity in model units.
export function state(t){
  const phase=t/interval
  const q=(Math.abs(phase-Math.round(phase))<1e-10?Math.round(phase):phase)%5
  const j=Math.floor(q),f=q-j
  const evaporated=Math.min(3,j+ease(f/.81))
  const absorbed=3*ease(q-3)
  return {j,f,evaporated,liquid:6-evaporated,absorbed,
    temperature:absorbed-evaporated,burst:j<3&&f<.81,recover:j===3}
}
export function create(){
  const w=exhibit([-.135,.18,0,6.09,5.955,.093,.173])
  w.interval=interval
  const exit=w.detail('exit',[-.96,2.817,.04],[.155,1.488,0,4.485,3.34,.114,.179])
  const liquid=w.detail('liquid',[-2.12,-2.294,.22],[-.977,-.399,0,3.451,4.39,-.191,.238])
  const wall=w.detail('wall',[2.16,-1.693,.051],[0,-.162,0,5.979,5.801,.05,.082])
  const x=-.949,bottom=-2.147
  cyl(liquid,frosted(sky,.14),1.147,3.755,x,-.275,0,40,'y')
  cyl(liquid,steel,1.159,.192,x,bottom-.075,0,40,'y')
  for(const y of [1.567,bottom])trim(liquid,steel,1.146,.049,x,y,0).rotation.x=Math.PI/2
  for(const dx of [-1.14,1.14])box(liquid,steel,.055,3.736,.074,x+dx,-.284,0)
  for(let i=0;i<=6;i++)box(liquid,i===6?brass:ivory,.234,.045,.068,x-.919,bottom+.39*i,.689)
  const pool=cyl(liquid,frosted(0x0ac3c1,.573),1.1,1,x,0,0,38,'y')
  pool.name='pool'
  const surface=trim(liquid,cyan,1.047,.046,x,0,0,40)
  surface.rotation.x=Math.PI/2
  cyl(exit,steel,1.139,.443,x,1.812,0,40,'y',.655)
  cyl(exit,dark,.447,.279,x,2.138,0,30,'y')
  cyl(exit,brass,.495,.427,x,2.473,0,32,'y')
  cyl(exit,steel,.123,.656,x+.73,2.462,0,22,'x')
  const dots=Array.from({length:8},()=>trim(liquid,ivory,.084,.022,0,0,0,16))
  const emerging=Array.from({length:3},()=>trim(liquid,ivory,.106,.028,0,0,0,16))
  const stream=Array.from({length:6},()=>trim(exit,cyan,.085,.022,0,0,0,14))
  box(wall,dark,.794,3.555,.285,2.078,-.136,0)
  for(let i=0;i<4;i++)box(wall,i===0?ivory:blue,.605,.086,.11,2.112,1.21-.894*i,.193)
  const pointer=arrow(wall,brass,.804,.086)
  pointer.rotation.z=-Math.PI/2
  pointer.name='temperature'
  const heat=Array.from({length:3},(_,i)=>{
    const a=arrow(wall,red,.639,.055)
    a.rotation.z=-Math.PI/2
    a.position.set(-2.991,.6-i*.673,.13)
    return a
  })
  w.motion.push((t,id)=>{
    const s=state(t),level=bottom+.39*s.liquid
    wall.visible=!id||id==='wall'
    exit.visible=id!=='liquid'
    pool.scale.y=.39*s.liquid
    pool.position.y=bottom+.195*s.liquid
    surface.position.y=level
    pointer.position.set(.878,1.21+s.temperature*.894,.183)
    heat.forEach(a=>a.visible=s.recover&&s.f>.01)
    dots.forEach((p,i)=>{
      const a=2.39*i+t*.86
      p.position.set(x+.751*Math.cos(a),level+.224+(1.189-level)*(.5+.49*Math.sin(a+i)),.564*Math.sin(a))
    })
    emerging.forEach((p,i)=>{
      p.visible=s.burst&&s.f>.01
      p.position.set(x+(i-1)*.562,level+.049+s.f*(1.225-level),.185*(i-1))
    })
    stream.forEach((p,i)=>{
      const d=(s.f*2.5+i/6)%1
      p.visible=s.burst&&s.f>.01
      p.position.set(x+1.201+2.058*d,2.462+.497*d*Math.sin(2.41*i),.242*d*Math.cos(i*2.41))
    })
  })
  w.update()
  return w
}
