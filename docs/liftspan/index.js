import {interval,crossing,makeFerry} from '../lib/bridge-crossing.js'
import {exhibit} from '../lib/exhibit.js'
import {metal,ink,path} from '../lib/forms.js'
import {group,box,bar,cyl,light,dark,copper,steel,brass} from '../gears/parts.js'
const red=metal(0xd6492b),blue=metal(0x107fa7),ochre=metal(0xec9c27),rope=ink(0x58f3e2)

export function create(){
  const w=exhibit([0,1.35,0,12.2,8.3,.4,.25])
  const a=w.detail('lift',[0,.47,.742],[0,1.35,0,10.2,7.7,.37,.11])
  const b=w.detail('towers',[-3.18,2,0.56],[-3,2,0,5.5,6.35,-.61,.17])
  const c=w.detail('weights',[3.681,3.518,1.26],[3.12,2.42,1,4.6,5.5,.09,.04])

  const span=group(a)
  span.name='roadway'
  box(a,blue,9.48,.131,8.32,0,-1.13,0)
  const ferry=makeFerry(a,-1.0645,red)
  for(const end of [-1,1])box(span,red,.14,.104,2.58,end*2.715,.894,0)
  const drives=[]
  w.interval=interval
  w.motion.push(t=>{
    const y=2.708*crossing(t,ferry)
    span.position.y=y
    a.userData.anchor[1]=y+.47
    c.userData.anchor[1]=3.518-y
    for(const drive of drives)drive(y)
  })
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
    box(b,dark,1.92,.191,1.477,s*3.755,0,0)
    box(b,steel,.78,.14,2.04,x,4.14,0)
    cyl(b,steel,.103,2.62,x,4.301,0)
    for(const k of [-1,1]){
      const z=k*.932
      for(const dx of [-.295,.295])box(b,light,.12,4.264,.131,x+dx,2.059,z)
      for(let j=0;j<6;j++)bar(b,steel,.036,[x-.295,.69*(j+j%2),z],[x+.295,.69*(j+1-j%2),z])
      const plane=k*1.26
      const weight=group(c,null,s*3.681,0,plane)
      weight.name='counterweight'
      box(weight,brass,.41,.768,.47)
      for(const h of [-.2,0,.2])box(weight,copper,.445,.042,.49,0,h,0)
      const sheave=group(c,null,x,4.301,plane)
      cyl(sheave,dark,.472,.127)
      cyl(sheave,brass,.341,.14)
      cyl(sheave,light,.089,.173,0,.228,0)
      path(c,rope,u=>[x+.483*Math.cos(Math.PI*u),4.301+.483*Math.sin(Math.PI*u),plane],.032,20)
      const inner=cyl(c,rope,.032,1,x-s*.483,0,plane,10,'y')
      const outer=cyl(c,rope,.032,1,x+s*.483,0,plane,10,'y')
      inner.name='spanCable'
      outer.name='weightCable'
      drives.push(y=>{
        weight.position.y=3.518-y
        sheave.rotation.z=-s*y/.483
        inner.scale.y=4.301-y-.894
        inner.position.y=(4.301+y+.894)/2
        outer.scale.y=4.301-weight.position.y-.384
        outer.position.y=(4.301+weight.position.y+.384)/2
      })
    }
  }
  w.update()
  return w
}
