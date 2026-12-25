import {interval,crossing,makeFerry} from '../lib/bridge-crossing.js'
import {exhibit} from '../lib/exhibit.js'
import {metal,ink} from '../lib/forms.js'
import {group,box,bar,bead,cyl,tau,light,dark,teal,steel,brass} from '../gears/parts.js'
const {PI,sin,cos}=Math
const red=metal(0xd6492b),blue=metal(0x107fa7)

export function create(){
  const w=exhibit([0,-.35,0,12.1,8.8,.325,.594])
  const a=w.detail('pivot',[0,-0.68,0],[0,-.35,0,4.1,3.64,.62,.16])
  const b=w.detail('span',[0.63,0.658,0.4],[0,-.38,0,10.4,9.2,0,1.29])
  const c=w.detail('rest',[3.311,-0.581,0.48],[3.37,-.28,0,4.53,3.65,.42,.36])

  box(c,blue,9.353,.144,8.653,0,-1.46,0)
  const yellow=ink(0xffcf35),dots=ink(0xe2faff)
  cyl(a,steel,.98,.994,0,-.906,0,36,'y')
  cyl(a,dark,1.099,.132,0,-.343,0,36,'y')
  const bearing=group(a)
  for(let j=0;j<18;j++)bead(bearing,brass,.081,.924*sin(j*tau/18),-.196,.924*cos(j*tau/18),10)
  const moving=group(b)
  moving.name='turntable'
  cyl(moving,teal,1.06,.0475,0,-.09125,0,40,'y')
  const index=box(moving,yellow,.14,.088,.105,0,-.089,1.063)
  const arc=group(b)
  for(let j=0;j<=16;j++){
    const angle=j*PI/32
    cyl(arc,dots,.053,.02,3.115*cos(angle),.852,-3.115*sin(angle),10,'y')
  }
  const tip=cyl(moving,yellow,.123,.055,3.115,.902,0,20,'y')
  const marker=box(moving,yellow,.09,.032,1.26,3.115,.122,0)
  const pads=[]
  box(moving,dark,6.35,.171,1.346,0,.018,0)
  for(let j=-7;j<=7;j++)box(moving,light,.211,.019,.038,j*.418,.111,0)
  for(const s of [-1,1]){
    for(const y of [.037,.732])box(moving,teal,6.39,.105,.103,0,y,s*.674)
    for(let i=0;i<10;i++){
      const x=-3.126+i*.625
      bar(moving,teal,.041,[x,i%2?.731:.061,.671*s],[x+.625,i%2?.061:.731,.671*s])
    }
    for(const x of [-3.126,-.139,.139,3.126])bar(moving,teal,.051,[x,0,s*.674],[x,.739,s*.674])
    box(c,steel,.591,1.17,1.927,s*3.263,-.837,0)
    const pad=box(c,brass,.23,.1845,1.526,s*3.116,-.15975,0)
    pad.name='seat'
    pads.push(pad)
    box(c,steel,.24,.189,1.315,s*3.43,-.1575,0)
    box(c,steel,.431,1.354,1.849,s*4.574,-.775,0)
    box(c,dark,1.458,.17,1.34,s*4.038,.022,0)
    for(const z of [-.717,.717])box(c,red,1.449,.162,.068,s*4.047,.127,z)
    for(let i=0;i<3;i++)box(c,light,.211,.019,.039,s*(3.519+.45*i),.111,0)
  }
  const ferry=makeFerry(c,-1.388,red,1.28)
  ferry.position.x=2.03
  w.interval=interval
  w.motion.push((t,id)=>{
    const turn=crossing(t,ferry)*PI/2
    moving.rotation.y=turn
    bearing.rotation.y=turn/2
    b.userData.anchor=[-2.65*cos(turn),.71,2.65*sin(turn)]
    ferry.visible=id!=='pivot'&&id!=='rest'
    index.visible=id==='pivot'
    tip.visible=arc.visible=id==='span'
    marker.visible=id==='rest'
    // The simplified end seats withdraw as the deck leaves the approaches.
    for(const pad of pads){
      pad.scale.y=1-.73*Math.min(1,turn/.14)
      pad.position.y=-.252+.09225*pad.scale.y
    }
  })
  w.update()
  return w
}
