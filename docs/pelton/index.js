import {exhibit} from '../lib/exhibit.js'
import {metal} from '../lib/forms.js'
import {group,box,cyl,bead,trim,tau,steel,dark,teal,brass} from '../gears/parts.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([-0.65,0,0,7.26,5.88,0.41,0.27])
  const a=w.detail('jet',[-2.82,-1.77,0],[-2.82,-1.77,0,3.47,3.47,0.51,0.38])
  const b=w.detail('spoons',[0,-1.77,.25],[0,-1.77,.25,4.3,4.3,0.51,0.38])
  const c=w.detail('shaft',[0,0,.51],[0,0,.51,3.19,3.19,0.51,0.38])
  const water=metal(0x3dcbee)
  cyl(a,teal,.49,.94,-3.59,-1.84,0,40,'x')
  cyl(a,steel,.53,.137,-3.13,-1.84,0,40,'x')
  cyl(a,brass,.406,.771,-2.7,-1.84,0,40,'x',.165)
  cyl(a,water,.12,2.36,-1.14,-1.84,0,28,'x')
  const rotor=group(b),drive=group(c)
  trim(rotor,dark,1.47,.127)
  for(let j=0;j<8;j++){
    const spoke=group(rotor)
    spoke.rotation.z=j*tau/8
    box(spoke,teal,.184,1.52,.22,0,.76,0)
  }
  for(let i=0;i<16;i++){
    const bucket=group(rotor)
    bucket.rotation.z=i*tau/16
    box(bucket,brass,.107,.664,.17,0,1.766,0)
    for(let s of [-1,1])for(let j=0;j<11;j++){
      const d=2.49*j/10
      box(bucket,steel,.084,.631,.089,.295*sin(d),1.82,s*(.063+.295*(1-cos(d)))).rotation.y=-s*d
    }
  }
  cyl(drive,steel,.466,.71)
  cyl(drive,dark,.211,2.46)
  for(let i=0;i<6;i++)cyl(drive,brass,.052,.107,.343*cos(i*tau/6),.343*sin(i*tau/6),.373,6)
  const drops=Array.from({length:28},()=>bead(a,water,.069))
  w.motion.push(t=>{
    drive.rotation.z=rotor.rotation.z=1.17*t
    drops.forEach((d,i)=>{
      const u=(1.64*t+i/28)%1
      d.position.set(.18-1.04*u,-1.84-.67*u*u+.047*cos(i), (i%2?1:-1)*(.32+u*1.41))
    })
  })
  return w
}
