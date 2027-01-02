import {path,group,box,bar,bead,frosted,sky} from '../lib/forms.js'
import {dark,steel,brass,trim,cyl} from '../gears/parts.js'
import {ivory,red,cyan,blue,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const step=3
// Schematic water boundaries in increasing temperature and pressure coordinates.
export function boundary(k,u){
  if(k===0)return [-3.22+1.93*u,-1.39+.92*u**1.7,.11]
  if(k===1)return [-1.29-.3*u,-.47+2.2*u,.11]
  return [-1.29+1.91*u,-.47+1.56*u**1.6,.11]
}
export function state(t){
  const k=Math.floor(t/step)%3
  const point=k===0?boundary(0,.44):k===1?boundary(1,0):[.95,1.43,.11]
  return {k,point,ice:k<2,liquid:k===1,supercritical:k===2}
}

export function create(){
  const w=exhibit([0,0,0,7.98,4.48,.09,.1])
  w.interval=step
  const cold=w.detail('sublime',boundary(0,.44),[0,0,0,7.88,4.38,.03,.04])
  const meet=w.detail('triple',boundary(1,0),[0,0,0,7.91,4.38,.025,.07])
  const end=w.detail('critical',boundary(2,1),[.48,.04,0,6.83,4.38,.08,.08])
  box(meet,dark,5.1,4.03,.16,-1.14,0,-.07)
  const axes=[-3.38,-1.68,.098]
  const temp=arrow(cold,red,4.59,.044)
  temp.position.set(...axes)
  temp.rotation.z=-Math.PI/2
  arrow(cold,steel,3.5,.044).position.set(...axes)
  for(const [k,p] of [cold,meet,end].entries())
    path(p,[cyan,ivory,blue][k],u=>boundary(k,u),.054,36)
  bead(meet,ivory,.101,...boundary(1,0))
  bead(end,blue,.104,...boundary(2,1))
  const ring=trim(w.root,brass,.216,.055,0,0,0)
  ring.name='selected'
  const cell=group(end,null,2.61,0,0)
  for(const h of [-1.58,1.58])cyl(cell,steel,1,.13,0,h,0,40,'y')
  cyl(cell,frosted(0xacdaff,.135),.93,3.02,0,0,0,40,'y')
  for(const x of [-.946,.946])bar(cell,steel,.031,[x,-1.55,0],[x,1.55,0])
  const ice=group(cell),liquid=cyl(cell,frosted(sky,.64),.91,1.42,0,-.8,0,40,'y')
  ice.name='ice'
  liquid.name='liquid'
  for(let i=0;i<3;i++){
    const q=2*Math.PI*i/3
    const block=box(ice,ivory,.54,.53,.54,.484*Math.sin(q),0,-.484*Math.cos(q))
    block.rotation.y=.28*i
  }
  const dots=Array.from({length:32},()=>bead(cell,cyan,.086,0,0,0,12))
  w.motion.push(t=>{
    const s=state(t)
    ring.position.set(...s.point)
    ring.position.z=.21
    ice.visible=s.ice
    ice.position.y=s.liquid?-.302:-1.245
    liquid.visible=s.liquid
    dots.forEach((m,i)=>{
      m.visible=s.supercritical||i<6
      const bottom=s.supercritical?-1.405:s.ice&&!s.liquid?-.63:.2
      const q=1.3*t+2.4*i,r=.72*Math.sin(i*4.9+.62*t)
      const f=.5+.48*Math.cos(t*(1.28+i%3*.26)+i*2.39)
      m.position.set(r*Math.sin(q),bottom+(1.43-bottom)*f,r*Math.cos(q))
    })
  })
  w.update()
  return w
}
