import {box,group,bead,metal,frosted,sky} from '../lib/forms.js'
import {brass,cyl,steel,dark,trim} from '../gears/parts.js'
import {red,blue,arrow,ivory} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=2.5,ratio=1.5,adiabat=2**1.5
// Volume in starting volumes. Pressure in units with nR = 1.
export function state(t){
  const q=t/interval%4,stroke=Math.floor(q),f=q-stroke
  const u=(1-Math.cos(Math.PI*f))/2
  const scale=[1,adiabat**u,adiabat,adiabat**(1-u)][stroke]
  const volume=scale*ratio**[u,1,1-u,0][stroke]
  const temperature=600*scale**(-2/3)
  return {temperature,volume,pressure:temperature/volume,stroke,u}
}

export function create(){
  const w=exhibit([0,.1,0,6.54,4.85,.09,.14])
  w.interval=interval
  const hot=w.detail('hot',[-2.61,.62,0],[-1.26,.04,0,4.11,4.75,.06,.15])
  const gas=w.detail('gas',[0,1.7,0],[0,.01,0,3.26,4.63,.19,.14])
  const cold=w.detail('cold',[2.61,-1.94,.16],[1.2,.04,0,4.32,4.75,-.05,.15])
  const bottom=-1.81
  const dye=metal(0xffffff)
  cyl(gas,dark,1.18,.21,0,bottom-.105,0,40,'y')
  cyl(gas,frosted(sky,.13),1,3.67,0,.022,0,40,'y')
  for(const y of [bottom,1.86])trim(gas,steel,1,.053,0,y,0).rotation.x=Math.PI/2
  for(const x of [-1,1])box(gas,steel,.062,3.67,.062,x,.025,0)
  const piston=group(gas)
  piston.name='plunger'
  cyl(piston,brass,.968,.13,0,.065,0,44,'y')
  cyl(piston,steel,.117,.54,0,.399,0,18,'y')
  cyl(piston,dark,.352,.105,0,.713,0,28,'y')
  const dots=Array.from({length:26},()=>bead(gas,dye,.089,0,0,0,10))
  for(const [sign,p,n,mat] of [[-1,hot,6,red],[1,cold,3,blue]]){
    const x=sign*2.62
    cyl(p,dark,.557,.18,x,bottom,0,28,'y')
    for(let i=0;i<n;i++)cyl(p,mat,.456,.267,x,bottom+.27+.361*i,0,28,'y').name='unit'
    const flow=arrow(p,ivory,.81,.066)
    flow.name='transfer'
    flow.rotation.z=-Math.PI/2
    flow.position.set(sign*1.66-.4,-1.38,.07)
    w.motion.push(t=>{
      const s=state(t)
      flow.visible=s.stroke===(sign<0?0:2)
      flow.position.x=sign*1.66-.4+.14*Math.sin(s.u*2*Math.PI)
    })
  }
  w.motion.push((t,id)=>{
    cold.visible=id!=='hot'
    hot.visible=id!=='cold'
    const {volume,temperature}=state(t),h=volume*.758
    piston.position.y=bottom+h
    dye.color.lerpColors(blue.color,red.color,(temperature-300)/300)
    dots.forEach((b,i)=>{
      const a=i*2.4+t*.85,r=.37+.14*(i%4)
      const y=.5+.49*Math.sin(2.35*t+1.97*i)
      b.position.set(r*Math.cos(a),bottom+.107+(h-.214)*y,r*Math.sin(a))
    })
  })
  w.update()
  return w
}
