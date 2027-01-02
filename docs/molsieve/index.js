import {bar,bead,box,metal} from '../lib/forms.js'
import {brass,steel,dark} from '../gears/parts.js'
import {red,cyan,ivory,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=1.867
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
export function state(t){
  const q=(Math.round(t/interval*1e9)/1e9)%6
  const release=smooth((q-4.131)/.869)
  const sites=[-1.854,0,1.854].map((x,i)=>{
    const f=q-i,u=smooth(f/.576),v=smooth((f-.576)/.424)
    return {visible:f>=-.00001,held:f>=1&&release===0,
      x:-3.286+(3.286+x)*u,y:.858-2.2*v+3.303*release}
  })
  return {q,sites,passed:q>=4,exit:-3.286+6.599*smooth(q-3),heat:q>4.13}
}
export function create(){
  const w=exhibit([0,-.139,0,7.611,5.242,.09,.212])
  w.interval=interval
  const openings=w.detail('pores',[-3.143,1.984,.09],[0,.612,0,7.481,3.494,.052,.151])
  const sites=w.detail('sites',[-1.876,-1.664,.071],[0,-.276,0,6.443,3.93,.215,.17])
  const bed=w.detail('bed',[3.286,1.969,.076],[0,.033,0,7.479,5.044,.031,.129])
  box(bed,dark,6.435,.217,1.381,0,-1.845,0)
  for(const x of [-3.173,3.173]){
    const flow=arrow(x<0?openings:bed,ivory,.829,.058)
    flow.rotation.z=-Math.PI/2
    flow.position.set(x-.417,1.969,.008)
  }
  const aqua=metal(0x4296a8),blue=metal(0x43aaff)
  const heat=[],water=[]
  for(const x of [-1.854,0,1.854]){
    for(const sign of [-1,1]){
      const points=[[.762,.458],[.296,.458],[.296,-.17],[.721,-.577],[.721,-1.141],[.438,-1.624],[0,-1.624]]
        .map(([a,b])=>[x+sign*a,b,0])
      for(let j=0;j<points.length-1;j++){
        const parent=j<2?openings:sites
        bar(parent,j<2?steel:aqua,.119,points[j],points[j+1],12)
        bead(parent,j<2?steel:cyan,.146,...points[j],12)
      }
    }
    bead(sites,cyan,.138,x,-1.624,0,12)
    const a=arrow(bed,red,.494,.065)
    a.position.set(x,-2.549,.25)
    heat.push(a)
    const ball=bead(sites,blue,.141,x,0,0,16)
    ball.name='water'+water.length
    water.push(ball)
  }
  const bypass=bead(bed,blue,.141,0,.872,.313,16)
  bypass.name='outlet'
  const stream=Array.from({length:5},()=>bead(openings,brass,.266,0,1.119,-.475,16))
  stream.forEach((b,i)=>b.name='carrier'+i)
  w.motion.push((t,id)=>{
    const s=state(t)
    bed.visible=!id||id==='bed'
    s.sites.forEach(({x,y,visible},i)=>{
      water[i].visible=visible
      water[i].position.set(x,y,.031)
      heat[i].visible=s.heat
    })
    bypass.visible=s.q>=3&&s.q<=4.183
    bypass.position.x=s.exit
    stream.forEach((b,i)=>{
      b.position.x=6.689*((s.q/3+i/5+.081)%1)-3.345
      b.position.y=1.282+.061*Math.sin(s.q*Math.PI+i)
    })
  })
  w.update()
  return w
}
