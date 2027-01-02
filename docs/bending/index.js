import {T,group,box,mesh} from '../lib/forms.js'
import {dark,brass,steel,cyl} from '../gears/parts.js'
import {ivory,red,blue,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const step=1.86,L=6.46,depth=.512
const moment=(b,h)=>b*h**3/12
const E=L**3/(48*.735*moment(2*depth,depth))
// Small-deflection solution for a central point load, reflected at midspan.
// u is the distance from the left support as a fraction of the span.
export function state(t,onEdge=false){
  const force=.5+.5*Math.cos(Math.PI*t/(2*step))
  const h=onEdge?2*depth:depth,b=onEdge?depth:2*depth
  const sag=force*L**3/(48*E*moment(b,h))
  const y=onEdge?-1.443:1.292
  function at(u,v=0){
    const q=Math.min(u,1-u)
    const dy=-sag*q*(3-4*q*q)
    const slope=(u>.5?1:-1)*sag*(3-12*q*q)/L
    const a=Math.atan(slope)
    return {x:L*(u-.5)-v*Math.sin(a),y:y+dy+v*Math.cos(a),a}
  }
  return {force,h,b,sag,y,at}
}

function strip(p,material,b,lo,hi){
  const g=new T.BoxGeometry(L,hi-lo,b,48,1,1)
  const meshPart=mesh(p,material,g)
  const pos=g.attributes.position
  const uv=Array.from({length:pos.count},(_,j)=>[pos.getX(j)/L+.5,pos.getY(j)>0?hi:lo])
  return at=>{
    for(const [j,[u,v]] of uv.entries()){
      const {x,y}=at(u,v)
      pos.setXY(j,x,y)
    }
    pos.needsUpdate=true
    g.computeVertexNormals()
    g.computeBoundingSphere()
  }
}

export function create(){
  const w=exhibit([0,.085,0,7.58,5.207,.203,.202])
  w.interval=step
  const flat=w.detail('flat',[-L/2,1.292,.662],[0,1.218,0,7.644,3.02,.147,.276])
  const edge=w.detail('edge',[L/2,-1.443,.372],[0,.066,0,7.711,5.059,-.394,.294])
  const layers=w.detail('layers',[2,1,.56],[0,.969,0,4.553,2.65,.038,.058])
  for(const [i,p] of [flat,edge].entries()){
    const {b,h,y}=state(0,i)
    const surface=i?p:layers
    const paint=[
      strip(surface,blue,b,.029,h/2),
      strip(surface,red,b,-h/2,-.029),
      strip(p,ivory,b,-.029,.029)
    ]
    for(const sign of [-1,1]){
      const x=sign*L/2
      box(p,dark,.406,.806,b+.183,x,y-.41,0)
      box(p,steel,.705,.121,b+.313,x,y-.861,0)
      cyl(p,steel,.231,b+.234,x,y,0,32)
      cyl(p,brass,.153,b+.287,x,y,0,28)
      cyl(p,dark,.071,b+.305,x,y,0,12)
    }
    for(let j=-10;j<=10;j++)box(p,ivory,.152,.032,.03,j*.273,y,b/2+.095)
    const marks=[]
    for(let j=1;j<16;j++){
      const g=group(surface)
      box(g,ivory,.038,h+.008,b+.036)
      g.name=(i?'edge':'flat')+' mark '+j
      marks.push(g)
    }
    const head=group(p)
    head.name=i?'lower head':'upper head'
    cyl(head,dark,.177,b+.131,0,.177,0,28)
    cyl(head,brass,.114,b+.153,0,.177,0,24)
    const load=arrow(head,red,.657,.078)
    load.rotation.z=Math.PI
    w.motion.push((t,focus)=>{
      if(i)p.visible=!focus||focus==='edge'
      const {at,force}=state(t,i)
      for(const change of paint)change(at)
      marks.forEach((g,j)=>{
        const a=at((j+1)/16)
        g.position.set(a.x,a.y,0)
        g.rotation.z=a.a
      })
      head.position.y=at(.5,h/2).y
      load.visible=force>1e-5
      load.scale.y=force
      load.position.y=.395+.657*force
      if(!i){
        const a=at(.8125,h/2)
        layers.userData.anchor=[a.x,a.y,b/2+.027]
      }
    })
  }
  w.update()
  return w
}
