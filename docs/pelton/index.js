import {exhibit} from '../lib/exhibit.js'
import {T,metal,ink,path} from '../lib/forms.js'
import {group,box,cyl,bead,trim,tau,steel,dark,teal,brass,mesh} from '../gears/parts.js'
const {sin,cos}=Math
const count=8,pitch=tau/count,speed=1.17,radius=1.98,lip=-2.315

// The two halves share a curved cross section. The splitter faces the
// incoming jet and the outer lips curl back toward the nozzle.
function bowl(){
  const shape=new T.Shape()
  for(const r of [.32,.265]){
    for(let i=0;i<=20;i++){
      const angle=2.68*(r===.32?i:20-i)/20
      const x=-r*sin(angle),z=.36-r*cos(angle)
      if(i===0&&r===.32)shape.moveTo(x,z)
      else shape.lineTo(x,z)
    }
  }
  shape.closePath()
  const geometry=new T.ExtrudeGeometry(shape,{depth:.646,bevelEnabled:false})
  geometry.rotateX(Math.PI/2)
  geometry.translate(0,2.163,0)
  return geometry
}

export function create(){
  const w=exhibit([-.65,-.12,0,7.26,6.18,.41,.27])
  const a=w.detail('jet',[-2.82,-radius,0],[-1.88,-1.8,0,5.28,3.2,.15,.25])
  const b=w.detail('spoons',[0,-radius,.25],[-.93,-radius,0,3.62,3.56,0,-1.39])
  const c=w.detail('shaft',[0,0,.51],[0,0,.51,4.92,4.92,.24,.15])
  const water=metal(0x189eea),white=ink(0xe5fcff)
  cyl(a,teal,.49,.94,-3.59,-radius,0,40,'x')
  cyl(a,steel,.53,.137,-3.13,-radius,0,40,'x')
  cyl(a,brass,.406,.771,-2.7,-radius,0,40,'x',.165)
  const jet=cyl(a,water,.097,1,0,-radius,0,24,'x')
  const rotor=group(b),drive=group(c)
  trim(rotor,dark,1.47,.127)
  for(let j=0;j<8;j++){
    const spoke=group(rotor)
    spoke.rotation.z=j*tau/8
    box(spoke,teal,.184,1.52,.22,0,.76,0)
  }
  cyl(rotor,brass,.085,.06,0,1.2,.126)
  const shell=bowl()
  function bucket(parent,angle){
    const pocket=group(parent)
    pocket.rotation.z=angle
    box(pocket,brass,.095,.73,.139,0,1.81,0).name='splitter'
    for(const side of [-1,1])mesh(pocket,steel,shell).scale.z=side
  }
  for(let i=0;i<count;i++)bucket(rotor,i*pitch)
  const isolated=group(b)
  bucket(isolated,Math.PI)
  cyl(drive,steel,.466,.71)
  cyl(drive,dark,.211,2.46)
  cyl(drive,brass,.052,.04,0,.127,1.24)
  for(let i=0;i<6;i++)cyl(drive,brass,.052,.107,.343*cos(i*tau/6),.343*sin(i*tau/6),.373,6)
  const highlights=Array.from({length:4},()=>cyl(a,white,.014,.18,0,0,0,6,'x'))
  // A fixed tracing shows how the split flow turns back. Moving white
  // marks follow the centerlines even when only one bucket is on screen.
  const streams=[]
  for(const side of [-1,1]){
    const flow=path(isolated,water,u=>{
      const d=Math.min(1,u*2.5)*2.68
      const f=Math.max(0,(u-.4)/.6)
      return [.197*sin(d)-1.12*f,-radius,side*(.36-.267*cos(d)+.79*f)]
    },.056,48)
    const curve=flow.geometry.parameters.path
    flow.name='returnFlow'
    const arrow=cyl(isolated,water,.125,.226,0,0,0,16,'y',0)
    arrow.position.copy(curve.getPointAt(1))
    arrow.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),curve.getTangentAt(1))
    const marks=Array.from({length:3},()=>bead(isolated,white,.068,0,0,0,8))
    streams.push({curve,marks})
  }
  const drops=Array.from({length:24},()=>bead(a,water,.057,0,0,0,8))
  const impact=time=>radius*Math.tan(T.MathUtils.euclideanModulo(speed*time+pitch/2,pitch)-pitch/2)
  jet.name='jet'
  isolated.name='splitFlow'
  rotor.name='runner'
  drive.name='drive'
  w.interval=pitch/(2*speed)
  w.motion.push((t,id)=>{
    const detail=id==='spoons'
    isolated.visible=detail
    rotor.visible=drive.visible=!detail
    drive.rotation.z=rotor.rotation.z=speed*t
    // The centerline meets a moving radial splitter. Hold one bucket
    // still in the close-up so both outgoing paths can be traced.
    const hit=detail?0:impact(t),length=hit-lip
    jet.scale.y=length
    jet.position.x=lip+length/2
    highlights.forEach((mark,i)=>{
      const u=(t*1.65+i/4)%1
      mark.position.set(lip+length*u,-radius-.067,.067)
      mark.scale.y=Math.min(1,15*u,15*(1-u))
    })
    if(detail){
      for(const {curve,marks} of streams)marks.forEach((mark,i)=>{
        curve.getPointAt((1.2*t+i/3)%1,mark.position)
      })
    }
    drops.forEach((drop,i)=>{
      drop.visible=!detail
      if(detail)return
      // Each pair remembers its release point as the next bucket arrives.
      const u=(1.85*t+Math.floor(i/2)/12)%1
      const x=impact(t-u/1.85)
      drop.position.set(x+.11-1.08*u,-radius-.49*u*u,(i%2?1:-1)*(.56+.91*u))
      drop.scale.set(1+.9*u,1,1)
    })
  })
  w.update()
  return w
}
