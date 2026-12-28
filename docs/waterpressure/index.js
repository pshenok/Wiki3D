import {T,group,mesh,bar,box,bead,frosted,metal,aqua,sky} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {steel,dark,brass,cyl,trim} from '../gears/parts.js'
import {arrow,red,cyan,ivory} from '../lib/kinetics.js'
const {PI,sin,cos}=Math
// Depths are measured down from one shared water surface.
export const surface=1.2,deepest=2.4
export const depth=t=>deepest*(.5-.5*cos(.55*t+1.9))
// Gauge pressure in still water is proportional to depth. One full sweep
// of a dial, from lower left to lower right, covers the deepest reading.
export const needle=d=>PI*(2-4*d/deepest)/3
export const push=d=>.43*d/deepest

const water=frosted(sky,.25),column=frosted(sky,.62),top=frosted(aqua,.8),glass=frosted(0xcfe8ff,.17)

function dial(p,r,x,y,z){
  const g=group(p,null,x,y,z)
  g.scale.setScalar(r)
  cyl(g,dark,1,.24,0,0,0)
  trim(g,steel,.98,.08,0,0,.12)
  for(let i=0;i<=4;i++){
    const a=needle(deepest*i/4)
    bar(g,ivory,.045,[-.62*sin(a),.62*cos(a),.15],[-.8*sin(a),.8*cos(a),.15],8)
  }
  const hand=group(g)
  hand.name='needle'
  bar(hand,red,.06,[0,-.14,.2],[0,.66,.2],8)
  bead(g,brass,.11,0,0,.21)
  return d=>hand.rotation.z=needle(d)
}

export function create(){
  const w=exhibit([.12,.23,0,6.5,5.3,.3,.2])
  const tank=-1.75,rim=1.5,floor=-2.02
  const deep=w.detail('depth',[tank-.47,2.12,0],[tank,.25,0,2.9,5.1,.3,.17])
  const probe=w.detail('directions',[0,0,.15],[tank,-.12,0,2.3,3.5,.24,.12])
  const jars=w.detail('vessels',[3.12,surface,0],[1.52,-.22,0,3.65,4,.2,.17])

  // Open-framed tank with a guide rod, quarter-depth marks and rim dial.
  box(deep,dark,2.06,.16,1.46,tank,floor-.08,0)
  // Water stays outside the parts, so a tap passes through to the probe.
  box(w.root,water,1.84,surface-floor-.02,1.24,tank,(surface+floor)/2+.01,0)
  box(w.root,top,1.84,.018,1.24,tank,surface,0)
  for(const x of [-.94,.94])for(const z of [-.64,.64])bar(deep,steel,.035,[tank+x,floor,z],[tank+x,rim,z])
  for(const z of [-.64,.64])bar(deep,steel,.035,[tank-.94,rim,z],[tank+.94,rim,z])
  for(const x of [-.94,.94])bar(deep,steel,.035,[tank+x,rim,-.64],[tank+x,rim,.64])
  bar(deep,steel,.04,[tank,floor,-.34],[tank,1.72,-.34])
  bar(deep,steel,.05,[tank,rim,-.64],[tank,rim,-.3])
  for(let i=0;i<=4;i++)box(deep,ivory,.3,.026,.03,tank,surface-deepest*i/4,-.4)
  const read=dial(deep,.5,tank,2.12,-.2)

  bead(probe,brass,.14,0,0,0,24)
  bar(probe,brass,.035,[0,0,0],[0,0,-.34])
  // Each arrow ends on the probe and lengthens away from it.
  const arrows=[0,1,2,3].map(i=>{
    const a=arrow(probe,cyan,1,.11)
    a.rotation.z=i*PI/2
    return a
  })
  w.motion.push(t=>{
    const d=depth(t),l=push(d)
    probe.position.set(tank,surface-d,0)
    read(d)
    arrows.forEach((a,i)=>{
      a.scale.setScalar(l)
      a.position.set((.15+l)*sin(i*PI/2),-(.15+l)*cos(i*PI/2),0)
    })
  })

  // Three open vessels share one passage at the deepest reading.
  const base=surface-deepest
  function vessel(x,r,lean){
    for(const [m,R,h,open] of [[column,r,deepest,false],[glass,r+.05,deepest+.3,true]]){
      const g=new T.CylinderGeometry(R,R,h,40,1,open).translate(0,h/2,0)
      g.applyMatrix4(new T.Matrix4().makeShear(0,0,lean,0,0,0))
      mesh(jars,m,g,x,base,0)
    }
    const at=x+lean*deepest
    cyl(jars,top,r,.018,at,surface,0,40,'y')
    trim(jars,brass,r+.06,.026,at,surface).rotation.x=PI/2
    trim(jars,steel,r+.05,.026,x+lean*(deepest+.3),rim).rotation.x=PI/2
    bar(jars,steel,.045,[x,base,0],[x,base-.36,.3])
    dial(jars,.31,x,base-.47,.42)(deepest)
  }
  vessel(.2,.15,0)
  vessel(1.3,.58,0)
  vessel(2.34,.2,.22)
  cyl(jars,column,.11,2.3,1.27,base,0,24,'x')
  cyl(jars,glass,.16,2.4,1.27,base,0,24,'x')
  box(jars,dark,2.98,.16,1.46,1.3,floor-.08,0)
  for(const x of [.75,1.85])bar(jars,dark,.07,[x,floor,0],[x,base-.1,0])
  w.update()
  return w
}
