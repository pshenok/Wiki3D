import {exhibit} from '../lib/exhibit.js'
import {paint,group,box,cyl,trim,tau,steel,dark,brass,copper} from '../gears/parts.js'
import {T,path,surface,ink} from '../lib/forms.js'
const {sin,cos,PI}=Math

const tilt=.445,turns=4.5,length=6.76,pitch=length/turns,slope=Math.tan(tilt)
const radius=1.012,segments=36

// Sweep a triangular section around the bottom of the trough. At each
// angle the flight sets the downhill edge. The level water surface meets
// the curved trough at the uphill edge, so the depth there falls to zero.
function pocket(parent,material){
  const parcel=group(parent)
  const geometry=new T.BufferGeometry()
  const positions=new T.BufferAttribute(new Float32Array((segments+1)*18),3)
  const triangles=[]
  for(let i=0;i<segments;i++)for(let j=0;j<3;j++){
    const a=6*i+2*j,b=a+1
    triangles.push(a,b,a+6,b,b+6,a+6)
  }
  geometry.setAttribute('position',positions)
  geometry.setIndex(triangles)
  const volume=new T.Mesh(geometry,material)
  parcel.add(volume)
  volume.name='waterPocket'
  let previous
  return x=>{
    parcel.position.x=x
    const room=length/2-x
    // Fill at the inlet and drain as the level reaches the outlet.
    const depth=Math.min(.55,1.45*(x+length/2),slope*room)
    parcel.visible=depth>.006
    if(!parcel.visible||x===previous||depth===.55&&previous===null)return
    previous=depth===.55?null:x
    const level=radius-depth
    const startAt=angle=>Math.max(-length/2-x,pitch*angle/tau+.012)
    // Find the two angles where the surface runs into the trough.
    const edge=outside=>{
      let inside=0
      for(let i=0;i<20;i++){
        const mid=(inside+outside)/2
        if(radius*cos(mid)>level+slope*startAt(mid))inside=mid
        else outside=mid
      }
      return inside
    }
    const left=edge(-1.4),right=edge(1.4)
    for(let i=0;i<=segments;i++){
      const angle=left+(right-left)*i/segments
      const c=cos(angle),s=sin(angle)
      const start=startAt(angle),end=(radius*c-level)/slope
      const r=(level+slope*start)/c
      // Duplicate each corner so the flat top has its own normals.
      const k=6*i
      for(const j of [0,5])positions.setXYZ(k+j,start,-r*c,-r*s)
      for(const j of [1,2])positions.setXYZ(k+j,start,-radius*c,-radius*s)
      for(const j of [3,4])positions.setXYZ(k+j,end,-radius*c,-radius*s)
    }
    positions.needsUpdate=true
    geometry.computeVertexNormals()
    geometry.computeBoundingSphere()
  }
}

export function create(){
  const w=exhibit([0,0,0,7.58,5.03,.296,.243])
  const shaft=w.detail('shaft',[2.76,1.363,0],[1.958,.842,0,4.383,3.595,.42,.36])
  const flight=w.detail('flight',[.126,.227,.646],[0,0,0,4.51,3.24,.31,.397])
  const water=w.detail('pockets',[-1.82,-1.41,.283],[0,-.19,0,7.95,4.85,0,.04])
  for(const g of [shaft,flight,water]){
    g.rotation.z=tilt
    const [x,y,z]=g.userData.anchor
    g.userData.anchor=[x*cos(tilt)+y*sin(tilt),y*cos(tilt)-x*sin(tilt),z]
  }
  const axle=group(shaft),blade=group(flight)
  cyl(axle,steel,.219,7.982,0,0,0,34,'x')
  cyl(axle,dark,.389,.424,3.703,0,0,6,'x')
  box(axle,brass,.204,.186,.148,3.693,.349,0)
  const mat=brass.clone()
  mat.side=T.DoubleSide
  mat.roughness=.52
  const helix=surface(blade,mat,(u,v)=>{
    const a=u*tau*turns,r=.194+.768*v
    return [(u-.5)*length,r*cos(a),r*sin(a)]
  },271,4)
  path(blade,copper,u=>[(u-.5)*length,.96*cos(u*turns*tau),.96*sin(u*turns*tau)],.033,301)
  const blue=paint(0x315568,.07,.76)
  blue.side=T.DoubleSide
  surface(shaft,blue,(u,v)=>[length*(u-.5),-1.023*sin(PI*(.827*v-.139)),-1.023*cos(PI*(.827*v-.139))],22,42)
  for(const x of [-3.22,3.22]){
    const rim=trim(shaft,dark,1.053,.077,x,0,0)
    rim.rotation.y=PI/2
  }
  const liquid=paint(0x098de5,.07,.34)
  liquid.side=T.DoubleSide
  const clear=mat.clone()
  clear.transparent=true
  clear.depthWrite=false
  clear.opacity=.24
  const highlight=paint(0x28e6e2,.08,.43)
  highlight.side=T.DoubleSide
  const parcels=Array.from({length:5},(_,i)=>pocket(water,i?liquid:highlight))
  const ticks=group(water)
  const white=ink(0xf5ffff)
  for(let i=0;i<4;i++)box(ticks,white,.032,.162,.064,(i+.5)*pitch-length/2+.31,-1.126,0)
  const pointer=box(ticks,white,.34,.068,.07,0,-1.243,0)
  pointer.name='pointer'
  const speed=.45
  w.interval=1/(4*speed)
  w.motion.push((t,id)=>{
    ticks.visible=id==='pockets'
    helix.material=ticks.visible?clear:mat
    const revolutions=t*speed
    blade.rotation.x=axle.rotation.x=-tau*revolutions
    // Transfer the highlight to the next inlet pocket as this one drains.
    const phase=(revolutions+.25)%4-.25
    parcels.forEach((move,i)=>{
      // The bottom of the helix is half a turn from its starting angle.
      const x=pitch*((i+phase+.5)%5)-length/2
      move(x)
      if(!i)pointer.position.x=x+.31
    })
  })
  w.update()
  return w
}
