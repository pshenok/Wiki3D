import {T,box,mesh,metal,group,bead} from '../lib/forms.js'
import {cyl,dark,brass,steel} from '../gears/parts.js'
import {cyan,red,ivory,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const step=1.92,width=3.61,h=1.619,first=.401,last=2.31
// For fixed geometry factor and stress range, ΔK is proportional to √a.
// With exponent 3 in the Paris law, 1/√a decreases linearly with cycles.
// This interval starts after initiation and ends before fast fracture.
function length(blocks){
  const u=blocks/6
  return ((1-u)/Math.sqrt(first)+u/Math.sqrt(last))**-2
}
export function state(t){
  const q=t/step%8,blocks=Math.min(6,q)
  const a=length(blocks),tip=a-width/2
  const broken=q>=6.28
  const gap=broken?.903*Math.min(1,(q-6.28)/.369):0
  const force=broken?0:.56+.44*Math.cos(2*Math.PI*blocks)
  const opening=.043+.116*force
  const ligament=broken?0:width-a
  return {blocks,a,tip,gap,force,opening,ligament,broken}
}

// Two solid plates meet over the uncracked section. Along the crack
// the two free faces open toward the edge and meet at the moving tip.
function plate(p,sign){
  const g=new T.BoxGeometry(2,1,.476,32,1,1)
  const m=mesh(p,metal(0x447ca3),g)
  m.name=sign===1?'upper':'lower'
  const pos=g.attributes.position
  const coords=Array.from({length:pos.count},(_,i)=>[pos.getX(i),pos.getY(i)*sign>0])
  return s=>{
    const end=h+.076*s.force
    coords.forEach(([u,outside],i)=>{
      const x=s.tip+u*(u<0?s.a:width-s.a)
      const y=outside?end:s.opening*Math.sqrt(Math.max(0,-u))
      pos.setXY(i,x,sign*(y+s.gap/2))
    })
    pos.needsUpdate=true
    g.computeVertexNormals()
    g.computeBoundingSphere()
  }
}

export function create(){
  const w=exhibit([0,0,0,5.095,6.512,.17,.133])
  // On narrow screens keep the two middle labels away from the row of
  // article controls that appears under the finger as a detail opens.
  const pose=w.view
  w.view=(focus,aspect=1)=>{
    const v=pose(focus,aspect)
    if(!focus&&aspect<1.25){
      const extra=Math.max(0,aspect-1)*2.45
      v.center[1]=.694+extra
      v.span=Math.max(v.span,(8.04+2*extra)*Math.min(1,aspect))
    }
    return v
  }
  w.interval=step
  const cycle=w.detail('cycle',[-1.713,1.932,.436],[0,0,0,4.96,6.551,.285,.178])
  const tip=w.detail('tip',[-1.4,0,.296],[-.334,-.253,0,3.661,2.411,.106,.098])
  const ligament=w.detail('ligament',[1.563,0,.273],[0,0,0,4.631,3.632,-.273,.193])
  const pin=group(tip)
  pin.name='tip'
  for(const d of [-1,1]){
    bead(pin,red,.112,0,0,d*.313,20)
    cyl(pin,dark,.133,.051,0,0,d*.281,28)
  }
  const ticks=Array.from({length:7},(_,k)=>{
    const mark=group(tip,null,length(k)-width/2,0,0)
    mark.name='mark '+k
    for(const d of [-1,1])box(mark,ivory,.041,.279,.027,0,0,d*.247)
    return mark
  })
  const rigs=[-1,1].map(sign=>{
    const solid=plate(ligament,sign)
    const edge=group(ligament)
    edge.name='gold'
    for(const d of [-1,1])box(edge,brass,1,.103,.032,0,0,d*.251)
    const jaw=group(cycle)
    const pull=arrow(jaw,red,.846,.117)
    pull.position.y=.492
    box(jaw,dark,4.062,.426,.933,0,.171,0)
    box(jaw,cyan,4.177,.058,.973,0,-.028,0)
    box(jaw,steel,3.958,.058,.959,0,.398,0)
    for(const x of [-1.692,-.59,.59,1.692]){
      cyl(jaw,steel,.112,.977,x,.167,0,14)
      cyl(jaw,dark,.058,.999,x,.167,0,6)
    }
    if(sign<0)jaw.rotation.z=Math.PI
    return s=>{
      solid(s)
      jaw.position.y=sign*(h+.076*s.force+s.gap/2)
      pull.visible=!s.broken
      pull.scale.y=s.force
      edge.visible=!s.broken
      edge.scale.x=s.ligament
      edge.position.set(s.a/2,sign*.052,0)
    }
  })
  w.motion.push(t=>{
    const s=state(t)
    for(const draw of rigs)draw(s)
    pin.position.set(s.tip,-s.gap/2,0)
    tip.userData.anchor=[s.tip,-s.gap/2,.424]
    ligament.userData.anchor[1]=.041-s.gap/2
    cycle.userData.anchor[1]=h+.076*s.force+s.gap/2+.171
    ticks.forEach((mark,j)=>{
      mark.visible=j<=s.blocks
      mark.position.y=-s.gap/2-.456
    })
  })
  w.update()
  return w
}
