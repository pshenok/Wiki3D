import {exhibit} from '../lib/exhibit.js'
import {metal} from '../lib/forms.js'
import {group,box,bar,bead,cyl,tau,light,dark,teal,steel,brass} from '../gears/parts.js'
const {PI,sin,cos,min,max}=Math
const red=metal(0xd6492b),blue=metal(0x1475ba)

export function create(){
  const w=exhibit([0,0.009,0,11.714,9.74,0.469,0.544])
  const a=w.detail('pivot',[0,-0.68,0],[0,-0.68,0,4.633,3.8454,0.71,0.052])
  const b=w.detail('span',[0.63,0.658,0.4],[0.63,0.658,0.4,7.878,6.53874,0.491,0.457])
  const c=w.detail('rest',[3.311,-0.581,0.48],[3.311,-0.581,0.48,4.583,3.80389,0.46,0.32])

  box(c,blue,9.353,.144,8.653,0,-1.46,0)
  cyl(a,steel,.98,1.167,0,-.871,0,36,'y')
  cyl(a,dark,1.099,.132,0,-.231,0,36,'y')
  for(let j=0;j<18;j++)bead(a,brass,.081,.924*sin(j*tau/18),-.134,.924*cos(j*tau/18),10)
  const moving=group(b)
  box(moving,dark,6.35,.171,1.346,0,.018,0)
  for(let j=-7;j<=7;j++)box(moving,light,.211,.019,.038,j*.418,.111,0)
  for(const s of [-1,1]){
    for(const y of [.037,.732])box(moving,teal,6.39,.105,.103,0,y,s*.674)
    for(let i=0;i<10;i++){
      const x=-3.126+i*.625
      bar(moving,teal,.041,[x,i%2?.731:.061,.671*s],[x+.625,i%2?.061:.731,.671*s])
    }
    for(const x of [-3.126,-.139,.139,3.126])bar(moving,teal,.051,[x,0,s*.674],[x,.739,s*.674])
    box(c,steel,.591,1.281,1.927,s*3.263,-.785,0)
    box(c,steel,.431,1.354,1.849,s*4.574,-.775,0)
    box(c,dark,1.458,.17,1.34,s*4.038,.022,0)
    for(const z of [-.717,.717])box(c,red,1.449,.162,.068,s*4.047,.127,z)
    for(let i=0;i<3;i++)box(c,light,.211,.019,.039,s*(3.519+.45*i),.111,0)
  }
  const boat=group(c,null,1.992,-1.279,0)
  box(boat,red,.696,.195,1.376,0,0,0)
  box(boat,light,.571,.315,.616,0,.221,0)
  box(boat,dark,.59,.162,.64,0,.466,0)
  box(boat,brass,.65,.061,.694,0,.577,0)
  w.motion.push(t=>{
    const v=Math.min(1,Math.max(0,.5-.741*cos(.852*t)))
    moving.rotation.y=PI*.5*v*v*(3-2*v)
    boat.position.z=3.55*Math.max(-1,Math.min(1,5*cos(t*.852*.5)))
  })
  return w
}
