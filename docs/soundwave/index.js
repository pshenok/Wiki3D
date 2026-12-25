import {ink} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {scene} from '../lib/organics.js'
import {bead,cyl,brass,dark,teal,light,steel,group,box,paint} from '../gears/parts.js'
const {sin,PI}=Math
const coral=paint(0xff654a,.12)
export function create(){
  const w=exhibit([0,0,0,10.71,4.96,0.32,0.54])
  const piston=w.detail('piston',[-4.21,0,0.34],[-2.7,.24,0,6.4,4.6,0,.28])
  const air=w.detail('air',[1.96,0.37,1.24],[0,0,0,9.05,4.55,0,0.28])
  const marker=w.detail('marker',[0,0,0.97],[0,0,0,4.6,4.2,0,0.22])
  const wall=group(piston)
  box(wall,steel,.22,2.1,2.46,0,0,0)
  box(wall,brass,.124,1.931,2.242,.127,0,0)
  cyl(wall,steel,.316,.58,-.31,0,0,24,'x')
  // A side view separates the columns. The arrow shows the plate's
  // current direction even when the reader pauses on a single frame.
  const arrow=group(wall,null,-1.17,0,0)
  arrow.name='plateMotion'
  const yellow=ink(0xffdc6b)
  cyl(arrow,yellow,.065,.51,-.13,0,0,12,'x')
  cyl(arrow,yellow,.205,.29,.26,0,0,18,'x',0)
  const source=-4.3
  const amplitude=.203,k=2.08,omega=2.5,spacing=.271
  const period=2*PI/omega,wavelength=2*PI/k
  w.interval=period/8
  const displacement=(x,t)=>amplitude*sin(k*x-omega*t)
  // Compression peaks where the spatial derivative of displacement is most negative.
  const pointers=[]
  for(let n=-2;n<=0;n++){
    const pointer=cyl(air,coral,0,.35,0,1.37,0,18,'y',.16)
    pointer.name='compression'
    pointers.push(pointer)
    const tick=box(pointer,light,.036,.15,.036,0,.415,0)
    tick.visible=false
    w.motion.push((t,id)=>{
      tick.visible=id==='air'
      pointer.position.x=(n+.5+t%period/period)*wavelength
      pointer.visible=Math.abs(pointer.position.x)<=14*spacing
    })
  }
  // Bracket complete wavelengths only, so neither end is clipped.
  for(const [i,left] of pointers.slice(0,-1).entries()){
    const right=pointers[i+1]
    const span=box(air,light,wavelength,.036,.036,0,1.86,0)
    span.name='wavelength'
    span.visible=false
    w.motion.push((t,id)=>{
      span.visible=id==='air'&&left.visible&&right.visible
      span.position.x=(left.position.x+right.position.x)/2
    })
  }
  // One draw per moving column. Reuse the same geometry for all teal rows.
  const {batch,group:template}=scene()
  function column(material,radius){
    const dots=template()
    for(let layer=0;layer<4;layer++)for(let i=0;i<4;i++)
      bead(dots,material,radius,0,.492*(layer-1.5),.557*(i-1.5),10)
    batch(dots)
    return dots.children[0]
  }
  const tealRow=column(teal,.069)
  const markedRow=group(marker)
  for(let j=-14;j<=14;j++){
    const row=j===0?markedRow:group(air)
    const x=spacing*j
    row.add(j===0?column(brass,.085):tealRow.clone())
    w.motion.push(t=>row.position.x=x+displacement(x,t))
  }
  box(air,dark,8.91,.126,2.59,.14,-1.18,0)
  for(let j=-14;j<=14;j++)box(air,j===0?brass:light,.047,.081,j===0?.34:.149,j*spacing,-1.091,1.184)
  // A moving diamond and a fixed center line distinguish the marked row
  // from its rest position even when the dot colors are hard to see.
  const diamond=box(markedRow,brass,.15,.15,.06,0,-1.46,1.31)
  diamond.rotation.z=PI/4
  diamond.name='displacement'
  const center=box(air,light,.06,.25,.05,0,-1.17,1.39)
  center.name='rest'
  w.motion.push((t,id)=>{
    diamond.visible=center.visible=id==='marker'
    wall.position.x=source+displacement(source,t)
    piston.userData.anchor[0]=wall.position.x+.127
    const velocity=-amplitude*omega*Math.cos(k*source-omega*t)
    arrow.visible=id==='piston'&&Math.abs(velocity)>1e-6
    arrow.rotation.y=velocity>0?0:PI
    marker.userData.anchor=[displacement(0,t),0,.835]
  })
  return w
}
