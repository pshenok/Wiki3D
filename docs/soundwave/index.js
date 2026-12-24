import {exhibit} from '../lib/exhibit.js'
import {bead,cyl,brass,dark,teal,light,steel,group,box} from '../gears/parts.js'
const {sin}=Math
export function create(){
  const w=exhibit([0,0,0,10.71,4.96,0.32,0.54])
  const piston=w.detail('piston',[-4.21,0,0.34],[-4.21,0,0.34,4.62,4.62,0.33,0.32])
  const air=w.detail('air',[1.96,0.37,1.24],[1.96,0.37,1.24,6.84,4.43,0.14,0.54])
  const marker=w.detail('marker',[0,0,0.97],[0,0,0.97,4.3,4.3,0.36,0.416])
  const wall=group(piston)
  box(wall,steel,.22,2.1,2.46,0,0,0)
  box(wall,brass,.124,1.931,2.242,.127,0,0)
  cyl(wall,steel,.316,.58,-.31,0,0,24,'x')
  const amplitude=.203
  const displacement=(x,t)=>amplitude*sin(2.08*x-2.5*t)
  for(let j=-14;j<=14;j++){
    const row=group(j===0?marker:air)
    const x=.271*j
    for(let k=0;k<4;k++)for(let i=0;i<4;i++){
      bead(row,j===0?brass:teal,j===0?.104:.082,0,.492*(k-1.5),.557*(i-1.5),10)
    }
    w.motion.push(t=>row.position.x=x+displacement(x,t))
  }
  box(air,dark,8.91,.126,2.59,.14,-1.18,0)
  for(let j=-14;j<=14;j++)box(air,j===0?brass:light,.047,.081,j===0?.34:.149,j*.271,-1.091,1.184)
  w.motion.push(t=>{
    wall.position.x=-4.3+displacement(-4.3,t)
    marker.userData.anchor=[displacement(0,t),0,.835]
  })
  return w
}
