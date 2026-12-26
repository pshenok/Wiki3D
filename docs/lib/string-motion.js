import {T,ink} from './forms.js'
import {group,bar,cyl,mesh,paint} from '../gears/parts.js'

const highlight=ink(0xde2147),cream=paint(0xfff6df,.04,.38)

// The enlarged trace uses the same phase and fixed ends as the string.
// Its guide sits behind the red line, so it disappears at rest.
export function stringMotion(strings,from,to,quarterPeriod,traceX,radius=.012,amplitudeScale=1){
  const [x0,bridge,z0]=from,[x1,nut,z1]=to,scale=nut-bridge
  const traceZ=Math.max(z0,z1)+.004
  const trace=group(strings,null,traceX,0,traceZ)
  trace.visible=false
  trace.name='trace'
  const guide=ink(0x86a9be)
  bar(trace,guide,.012,[0,bridge,-.05],[0,nut,-.05],6)
  for(const [x,y] of [from,to]){
    bar(trace,guide,.01,[0,y,-.05],[x-traceX,y,.006],6)
    cyl(trace,cream,.09,.06,0,y,0,16)
    cyl(trace,highlight,.05,.075,0,y,0,16)
  }
  function strand(parent,radius,offset,amplitude){
    const moving=mesh(parent,highlight,new T.CylinderGeometry(radius,radius,scale,6,48,true))
    moving.name=offset?'vibration':'magnified'
    moving.position.y=(nut+bridge)/2
    const pos=moving.geometry.attributes.position
    const rest=new Float32Array(pos.count),swing=new Float32Array(pos.count)
    for(let i=0;i<pos.count;i++){
      const u=pos.getY(i)/scale+.5
      rest[i]=pos.getX(i)+(offset?x0+(x1-x0)*u:0)
      swing[i]=amplitude*Math.sin(Math.PI*u)
      if(offset)pos.setZ(i,pos.getZ(i)+z0+(z1-z0)*u)
    }
    moving.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,0,offset?(z0+z1)/2:0),scale/2+.1)
    return phase=>{
      for(let i=0;i<pos.count;i++)pos.setX(i,rest[i]+phase*swing[i])
      pos.needsUpdate=true
      moving.geometry.boundingBox=null
    }
  }
  const actual=strand(strings,radius,true,.046*amplitudeScale)
  const amplitude=.54
  const enlarged=strand(trace,.044,false,amplitude)
  const midpoint=group(trace,null,0,(nut+bridge)/2,.06)
  midpoint.name='midpoint'
  cyl(midpoint,ink(0x142335),.139,.02,0,0,0,24)
  cyl(midpoint,ink(0xffce44),.105,.03,0,0,0,24)
  return (t,id,gain=1)=>{
    trace.visible=id==='strings'
    const phase=gain*Math.sin(Math.PI*t/(2*quarterPeriod))
    actual(phase)
    if(trace.visible){
      enlarged(phase)
      midpoint.position.x=amplitude*phase
    }
  }
}
