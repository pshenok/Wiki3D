import {T,mesh,box,group} from '../lib/forms.js'
import {brass,copper,steel,dark,cyl} from '../gears/parts.js'
import {arrow,cyan,red,ivory} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const step=1.8,base=-1.71,L=2.63,r=.208,x=1.382
// Matched pulls, residual extension, localized extension and necking.
// Only the elastic part follows Hooke's law. The later stages show one
// possible sequence for a ductile sample, with a drop in force at rupture.
const stages=[
  [0,0,0,0],[1,0,0,0],[0,0,0,0],[1.55,0,0,0],
  [1.79,.349,0,0],[0,.349,0,0],[1.97,.426,0,0],
  [1.33,.426,.374,.62],[1.16,.426,.466,.72]
]
export function state(t){
  const k=t/step%10,i=Math.min(7,Math.floor(k))
  const u=Math.min(1,(k-i)*1.24),f=u*u*(3-2*u)
  const [pull,set,local,neck]=stages[i].map((a,j)=>a+f*(stages[i+1][j]-a))
  const parted=k>=7.81,force=parted?0:pull
  const elastic=d=>.198*force/(d*d)
  const body=L+elastic(1)+set
  const gap=parted?.198*pull+.24*Math.min(1,(k-7.81)/.19):0
  return {force,body,local,neck,gap,thin:body+local+gap,thick:L+elastic(2)}
}

// Reuse a capped mesh on either side of the fracture. Its waist narrows
// smoothly, and each half of the gold band stays attached to its own end.
function half(parent,dir){
  const shape=new T.CylinderGeometry(1,1,1,28,12)
  const m=mesh(parent,brass,shape,-x,0,0)
  const p=shape.attributes.position,original=p.array.slice()
  m.name=dir<0?'lower neck':'upper neck'
  return s=>{
    const h=.159*s.body+s.local/2
    const center=base+(s.thin+dir*s.gap)/2
    for(let j=0;j<p.count;j++){
      const v=.5+dir*original[3*j+1]
      const radius=r*(1-s.neck*(1-v*v)**3)
      p.setXYZ(j,original[3*j]*radius,dir*v*h,original[3*j+2]*radius)
    }
    p.needsUpdate=true
    m.position.y=center
    shape.computeVertexNormals()
    shape.computeBoundingSphere()
  }
}

export function create(){
  const w=exhibit([0,.138,0,5.95,5.74,.148,.121])
  w.interval=step
  const thin=w.detail('thin',[-1.942,-1.94,.55],[-1.419,.08,0,3.342,5.58,.19,.103])
  const thick=w.detail('thick',[1.942,-1.94,.55],[0,.019,0,5.712,5.451,.103,.117])
  const neck=w.detail('neck',[-x,0,.219],[-x,.038,0,2.425,2.772,.419,.112])
  const waist=[half(neck,-1),half(neck,1)]
  const rigs=[thin,thick].map((p,j)=>{
    const d=j?1:-1,c=d*x,rad=r*(j+1)
    const frame=group(p,null,c,0,0)
    const rail=d*.983
    box(frame,dark,2.324,.216,1.253,0,base-.551,0)
    box(frame,steel,1.981,.078,1.059,0,base-.421,0)
    box(frame,dark,.188,4.303,.217,rail,.116,.156)
    for(let k=0;k<=6;k++){
      const len=k?.153:.379
      box(frame,k?steel:ivory,len,k?.032:.062,.087,rail-d*(len-.149)/2,base+L+k*.198,.321)
    }
    function grip(y){
      const clamp=group(frame,null,0,y,0)
      const side=y===base?-1:1
      box(clamp,dark,1.209,.326,1.041,0,side*.183,0)
      for(const sign of [-1,1]){
        box(clamp,steel,.198,.338,1.085,sign*.547,side*.174,0)
        cyl(clamp,brass,.056,.058,sign*.547,side*.174,.552,12)
      }
      box(clamp,cyan,1.302,.055,1.083)
      return clamp
    }
    grip(base)
    const top=grip(base+L)
    top.name=j?'thick grip':'thin grip'
    const load=arrow(top,red,.791,.089)
    load.position.y=.378
    const rod=cyl(frame,copper,rad,1,0,0,0,32,'y')
    const other=j?null:cyl(frame,copper,rad,1,0,0,0,32,'y')
    return s=>{
      const height=j?s.thick:s.thin
      top.position.y=base+height
      load.visible=s.force>1e-5
      load.scale.y=s.force/2
      const h=j?height:s.body*.341
      rod.position.y=base+h/2
      rod.scale.y=h
      if(other){
        other.position.y=base+height-h/2
        other.scale.y=h
      }
    }
  })
  w.motion.push((t,focus)=>{
    thick.visible=focus!=='thin'&&focus!=='neck'
    const s=state(t)
    for(const draw of rigs)draw(s)
    for(const draw of waist)draw(s)
    neck.userData.anchor[1]=base+(s.thin-s.gap)/2
  })
  w.update()
  return w
}
