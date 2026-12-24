import {exhibit} from '../lib/exhibit.js'
import {T} from '../lib/forms.js'
import {group,cyl,plate,steel,light,dark,teal,brass} from '../gears/parts.js'
const {PI,sqrt}=Math
export function create(){
  const w=exhibit([0,0.02,0,6,6.91,0.55,0.37])
  const a=w.detail('punch',[0,1.33,0],[0,1.33,0,3.94,3.94,0.51,0.38])
  const b=w.detail('sheet',[.8,-.56,0],[.8,-.56,0,4.69,4.69,0.51,0.38])
  const c=w.detail('dies',[-1.59,-.43,0],[-1.59,-.43,0,4.61,4.61,0.51,0.38])
  // The missing front sector reveals the cup and the punch inside it.
  function sector(g,m,inner,outer,y,h){
    const slice=new T.Shape()
    slice.absarc(0,0,outer,0,1.37*PI,false)
    slice.absarc(0,0,inner,1.37*PI,0,true)
    slice.closePath()
    const ring=plate(g,m,slice,h,0,y,0,.004)
    ring.rotation.x=-PI/2
    ring.position.set(0,y+.004-h/2,0)
    return ring
  }
  sector(c,teal,1.073,2.52,-.42,.72)
  sector(c,steel,1.13,2.42,.241,.36)
  cyl(a,light,.915,2.91,0,1.47,0,52,'y')
  cyl(a,dark,.74,.34,0,3.02,0,52,'y')
  cyl(a,teal,.938,.16,0,.41,0,52,'y')
  const wall=group(b)
  sector(wall,brass,.925,1.01,0,1)
  const bottom=cyl(b,brass,1,.105,0,0,0,52,'y')
  const flange=group(b)
  const rings=Array.from({length:55},(_,i)=>sector(flange,brass,1+i*.023,1.027+i*.023,0,.111))
  w.motion.push(t=>{
    const h=.002+2.04*(t%5)/5
    a.position.y=.052-h
    bottom.position.y=-h
    wall.scale.y=h
    wall.position.y=-h/2
    rings.forEach((r,i)=>r.visible=1+i*.023<=sqrt(2.25**2-1.97*h))
    b.userData.anchor=[.87,-h*.7,-.47]
  })
  return w
}
