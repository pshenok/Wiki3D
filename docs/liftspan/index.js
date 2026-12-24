import {exhibit} from '../lib/exhibit.js'
import {metal} from '../lib/forms.js'
import {group,box,bar,cyl,light,dark,copper,steel,brass} from '../gears/parts.js'
const {cos}=Math
const red=metal(0xd6492b),blue=metal(0x1475ba),ochre=metal(0xec9c27),black=metal(0x192332)

export function create(){
  const w=exhibit([0,1.441,0,11.2,7.73,0.477,0.304])
  const a=w.detail('lift',[0,1.294,0],[0,1.294,0,7.338,6.09054,0.36,0.188])
  const b=w.detail('towers',[-3.18,2,0.56],[-3.18,2,0.56,5.256,4.36248,0.762,0.298])
  const c=w.detail('weights',[3.4,1.98,0.68],[3.4,1.98,0.68,4.42,3.6686,0.791,0.26])

  const span=group(a)
  box(a,blue,9.344,.131,3.71,0,-1.13,0)
  box(span,dark,5.59,.191,1.441,0,0,0)
  for(let i=-6;i<=6;i++)box(span,light,.186,.024,.04,i*.432,.106,0)
  for(const side of [-1,1]){
    const z=.736*side
    for(const y of [0,.894])box(span,red,5.589,.104,.123,0,y,z)
    for(let i=0;i<=8;i++){
      const x=-2.735+i*.684
      bar(span,red,.044,[x,0,z],[x,.882,z])
      if(i<8)bar(span,ochre,.037,[x,i%2?.887:0,z],[x+.684,i%2?0:.887,z])
    }
  }
  for(const s of [-1,1]){
    const x=s*3.198
    box(b,steel,1.208,1.126,2.341,x,-.595,0)
    box(b,steel,.473,1.063,1.881,s*4.477,-.589,0)
    box(b,dark,1.861,.176,1.477,s*3.787,0,0)
    box(b,steel,1.19,.184,2.182,x,4.195,0)
    const weight=group(c,null,s*3.681,0,0)
    box(weight,brass,.41,.768,1.848,0,0,0)
    for(const h of [-.212,0,.212])box(weight,copper,.445,.042,1.874,0,h,0)
    for(const k of [-1,1]){
      const z=k*.948
      for(const dx of [-.333,.333])box(b,light,.143,4.264,.131,x+dx,2.059,z)
      for(let j=0;j<6;j++)bar(b,steel,.048,[x-.333,.69*(j+j%2),z],[x+.333,.69*(j+1-j%2),z])
      const sheave=group(c,null,x,4.301,k*.72)
      cyl(sheave,dark,.472,.127)
      cyl(sheave,brass,.341,.14)
      cyl(sheave,light,.089,.173,0,.228,0)
      const inner=cyl(c,black,.027,1,x-s*.483,0,k*.72,12,'y')
      const outer=cyl(c,black,.027,1,x+s*.483,0,k*.72,12,'y')
      w.motion.push(t=>{
        const y=1.354*(1-cos(t*.846))
        span.position.y=y
        a.userData.anchor=[0,y+.47,.742]
        weight.position.y=3.518-y
        sheave.rotation.z=-s*y/.483
        inner.scale.y=4.301-y-.883
        inner.position.y=(4.301+y+.883)/2
        outer.scale.y=4.301-weight.position.y
        outer.position.y=(4.301+weight.position.y)/2
      })
    }
  }
  return w
}
