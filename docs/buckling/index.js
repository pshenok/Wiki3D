import {T,mesh,group,box,bar,bead} from '../lib/forms.js'
import {cyl,trim,steel,dark,brass} from '../gears/parts.js'
import {arrow,ivory,red,cyan} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

function dial(p,x,y,r,divisions){
  const face=group(p,null,x,y,.3)
  face.scale.setScalar(r)
  cyl(face,dark,1,.2)
  trim(face,steel,.97,.07,0,0,.12)
  const angle=f=>Math.PI*(.67-1.34*f)
  for(let j=0;j<=divisions;j++){
    const a=angle(j/divisions)
    bar(face,ivory,.044,[-.64*Math.sin(a),.64*Math.cos(a),.14],[-.82*Math.sin(a),.82*Math.cos(a),.14],8)
  }
  const hand=group(face)
  hand.name='needle'
  bar(hand,red,.064,[0,-.11,.18],[0,.69,.18],8)
  bead(face,brass,.13,0,0,.2)
  return f=>hand.rotation.z=angle(f)
}

const L=3.748,y0=-1.547,step=2.21
const ease=u=>u<0?0:u>1?1:u*u*(3-2*u)
// First admissible pinned mode for each constraint. Reveal the shape
// only at its critical force. Linear theory does not set the amplitude.
export function state(t,braced=false){
  const q=t/step%3,n=braced?2:1
  const critical=n*n
  const first=ease(q/.588)
  const loading=first+(critical-1)*ease((q-1)/.588)
  const force=loading*(1-ease((q-2.54)/.45))
  const amplitude=(braced?.436:-.749)*ease((q-n+.396)/.365)*(1-ease((q-2.193)/.339))
  const at=u=>{
    const phase=n*Math.PI*u
    const slope=amplitude*n*Math.PI*Math.cos(phase)/L
    return {x:amplitude*Math.sin(phase),y:y0+L*u,angle:Math.atan(slope)}
  }
  return {force,critical,at}
}

function column(p,c){
  const g=new T.BoxGeometry(.177,L,.629,1,48,1)
  mesh(p,cyan,g,c,0,0).name='strip'
  const pos=g.attributes.position
  const points=Array.from({length:pos.count},(_,j)=>[pos.getX(j),pos.getY(j)/L+.5])
  const bands=Array.from({length:7},()=>box(p,ivory,.19,.04,.647))
  return at=>{
    points.forEach(([v,u],j)=>{
      const {x,y,angle}=at(u)
      pos.setXY(j,x+v*Math.cos(angle),y-v*Math.sin(angle))
    })
    pos.needsUpdate=true
    g.computeVertexNormals()
    g.computeBoundingSphere()
    bands.forEach((m,j)=>{
      const {x,y,angle}=at((j+1)/8)
      m.position.set(c+x,y,0)
      m.rotation.z=-angle
    })
  }
}

export function create(){
  const w=exhibit([0,.033,0,5.582,6.935,.157,.108])
  w.interval=step
  const pins=w.detail('pins',[-1.35,y0+L,.425],[-1.619,.426,0,3.498,5.538,.191,.13])
  const brace=w.detail('brace',[1.645,.327,.352],[1.528,.825,0,3.422,5.622,-.341,.141])
  const loads=w.detail('loads',[1.35,-2.623,.427],[0,.031,0,5.344,6.927,.029,.059])
  for(const [i,p] of [pins,brace].entries()){
    const c=i?1.35:-1.35
    const change=column(p,c)
    for(let j=1;j<14;j++)box(p,steel,.033,.141,.039,c,y0+L*j/14,-.42)
    for(const d of [-1,1]){
      const y=d===1?y0+L:y0
      box(p,dark,1.197,.177,.856,c,y+d*.272,0)
      cyl(p,steel,.222,.776,c,y,0)
      cyl(p,brass,.132,.827,c,y,0)
      cyl(p,dark,.061,.858,c,y,0,12)
    }
    const gauge=dial(loads,c,-2.627,.652,4)
    const push=arrow(p,red,1,.081)
    push.rotation.z=Math.PI
    push.name='push'
    box(loads,dark,1.439,1.396,.279,c,-2.602,-.174)
    if(i){
      const middle=y0+L/2
      box(brace,dark,1.852,.322,.216,c+.329,middle,-.449)
      box(brace,steel,.145,2.504,.246,c+1.183,middle-.888,-.448)
      box(brace,dark,.722,.138,.862,c+1.025,y0-.277,-.141)
      for(const d of [-1,1]){
        cyl(brace,brass,.186,.849,c+d*.288,middle,0,32)
        cyl(brace,steel,.091,.895,c+d*.288,middle,0,18)
      }
    }
    w.motion.push((t,focus)=>{
      const {force,at}=state(t,i)
      change(at)
      p.visible=!focus||focus==='loads'||focus===(i?'brace':'pins')
      loads.visible=!focus||focus==='loads'
      push.visible=force>1e-5
      push.scale.y=force/4
      push.position.set(c,y0+L+.417+force/4,0)
      gauge(force/4)
    })
  }
  w.update()
  return w
}
