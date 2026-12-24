import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {group,paint,cyl,box,bar,bead,light,steel,dark,charcoal} from '../gears/parts.js'
import {path} from '../lib/forms.js'

export function create(){
  const w=exhibit([0,1.337,0,8.16,4.8,.487,.306])
  const track=w.detail('track',[-1.89,.496,.652],[-1.39,.69,0,5.055,2.36,-.641,.051])
  const skis=w.detail('skis',[3.014,.119,1],[2.402,.094,0,4.427,3.454,.38,.835])
  const body=w.detail('body',[1.03,1.853,.61],[.373,1.764,0,5.514,3.148,-.416,.499])
  const lime=paint(0x93db33,.185),blue=paint(0x1c75a6,.412)
  const l=3.75,r=.48,b=Math.PI*r,p=2*l+2*b
  function at(s){
    if(s<l)return [s,r,0]
    s-=l
    if(s<b)return [l+r*Math.sin(s/r),r*Math.cos(s/r),-s/r]
    s-=b
    if(s<l)return [l-s,-r,-Math.PI]
    s-=l
    return [-r*Math.sin(s/r),-r*Math.cos(s/r),-Math.PI-s/r]
  }
  for(let i=0;i<51;i++){
    const link=box(track,dark,.214,.105,1.193)
    box(link,charcoal,.083,.079,1.243,0,.078,0)
    w.motion.push(t=>{
      const [x,y,a]=at((i*p/51+1.085*t)%p)
      link.position.set(x-3.055,y+.604,0)
      link.rotation.z=a
    })
  }
  for(let i=0;i<=5;i++){
    const x=-3.055+i*.75,rad=i===0||i===5?.421:.271
    const wheel=group(track,null,x,.196+rad,0)
    cyl(wheel,charcoal,rad,1.048)
    cyl(wheel,steel,rad*.76,1.109)
    cyl(wheel,lime,.089,1.121)
    for(let j=0;j<3;j++)box(wheel,dark,1.46*rad,.051,1.126).rotation.z=Math.PI*j/3
    w.motion.push(t=>{wheel.rotation.z=-t*1.085/rad})
  }
  box(body,dark,5.231,.222,1.627,-.68,1.274,0)
  bead(body,lime,1,.988,1.631,0,28).scale.set(1.555,.815,.954)
  bead(body,charcoal,1,-.994,1.486,0,28).scale.set(1.696,.374,.619)
  bead(body,blue,1,1.054,2.186,0,24).scale.set(.538,.792,.722)
  bar(body,dark,.094,[.556,2.112,0],[.114,2.53,0])
  cyl(body,charcoal,.074,1.774,.114,2.53,0)
  for(const d of [-1,1]){
    bead(body,light,1,2.162,1.971,d*.403).scale.set(.238,.143,.242)
    const z=1.135*d
    box(skis,charcoal,2.79,.128,.452,1.911,.077,z)
    for(let i=0;i<7;i++)box(skis,charcoal,.137,.128,.452,3.314+.74*Math.sin(i*.164),.817-.74*Math.cos(i*.164),z).rotation.z=i*.164
    bar(skis,lime,.065,[3.92,.434,z],[3.032,.16,z])
    for(const x of [1.01,2.05])bar(skis,steel,.067,[x,1.614,d*.582],[1.914,.209,z])
    bar(skis,dark,.099,[1.914,.16,z],[1.914,.922,z])
    path(skis,lime,t=>[1.914+.143*Math.cos(t*36),.237+t*.651,z+.143*Math.sin(t*36)],.044,90)
  }
  w.update()
  return w
}
