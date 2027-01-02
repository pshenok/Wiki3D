import {group,bar,box,bead,frosted,sky} from '../lib/forms.js'
import {brass,steel,dark,cyl,trim} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
import {red,ivory,cyan} from '../lib/kinetics.js'

const interval=3
export function state(t){
  // Hold the three readings. Move at constant temperature between them.
  const v=[1,.5,2],k=Math.floor(t/interval)%3
  const a=Math.max(0,t%interval-2)
  const volume=v[k]+(v[(k+1)%3]-v[k])*a*a*(3-2*a)
  return {volume,absolute:1/volume,gauge:1/volume-1}
}
const angle=p=>Math.PI*(1/3-p/2)

function dial(p,x,start){
  const face=group(p,null,x,.16,.15)
  cyl(face,dark,1,.22)
  trim(face,steel,.97,.065,0,0,.12)
  for(let i=start;i<=4;i++){
    const a=angle(i/2),r=i===0?.51:i%2?.74:.61
    bar(face,i===0?ivory:cyan,i===0?.047:.03,[-r*Math.sin(a),r*Math.cos(a),.15],[-.86*Math.sin(a),.86*Math.cos(a),.15])
  }
  const hand=group(face)
  hand.name='hand'
  bar(hand,red,.05,[0,-.13,.19],[0,.68,.19])
  bead(face,brass,.12,0,0,.23)
  bar(p,steel,.064,[x,-.82,0],[x,-1.27,0])
  bar(p,steel,.064,[x,-1.27,0],[Math.sign(x)*.55,-1.27,0])
  return p=>hand.rotation.z=angle(p)
}

export function create(){
  const w=exhibit([0,.06,0,6.05,3.8,.07,.1])
  w.interval=interval
  const a=w.detail('gauge',[-2.36,.99,.1],[-1.57,-.08,0,3.53,3.08,.08,.1])
  const b=w.detail('absolute',[2.36,.99,.1],[0,0,0,6,3.5,.05,.08])
  const c=w.detail('suction',[0,-1.44,0],[0,.03,0,4.27,3.99,.19,.09])
  const gauge=dial(a,-1.88,-2),absolute=dial(b,1.88,0)
  const floor=-1.4
  cyl(c,dark,.68,.2,0,floor-.1,0,40,'y')
  cyl(w.root,frosted(sky,.29),.6,2.94,0,.07,0,40,'y')
  trim(c,steel,.6,.04,0,1.54).rotation.x=Math.PI/2
  for(const v of [.5,1,2])box(c,ivory,.18,.035,.06,.61,floor+1.28*v,0)
  const piston=group(c)
  piston.name='piston'
  cyl(piston,brass,.57,.16,0,.08,0,40,'y')
  cyl(piston,steel,.09,.42,0,.37,0,20,'y')
  cyl(piston,dark,.33,.1,0,.61,0,30,'y')
  const gas=Array.from({length:21},()=>bead(c,cyan,.067,0,0,0,10))
  w.motion.push(t=>{
    const s=state(t),height=1.28*s.volume
    gauge(s.gauge)
    absolute(s.absolute)
    piston.position.y=floor+height
    gas.forEach((m,i)=>{
      const a=2.4*i+t*(i%2?1:-1),r=.2+.19*(i%4)/3
      m.position.set(r*Math.sin(a),floor+.09+(height-.18)*(.5+.5*Math.sin(i*7+t*2.1)),r*Math.cos(a))
    })
  })
  w.update()
  return w
}
