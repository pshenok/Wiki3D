import {exhibit} from '../lib/exhibit.js'
import {box,group,cyl,casework} from '../lib/digital.js'
import {copper} from '../gears/parts.js'
import {red,blue,wire,scale,pointer,winding} from '../lib/electrical.js'
const {sin,cos,PI,exp}=Math
// A smooth flux proxy for a magnet translating along the coil axis.
export function signal(t){
  const x=2.79*cos(t)
  const flux=exp(-.32*x*x)
  return {x,flux,emf:-.64*x*2.79*sin(t)*flux}
}
export function create(){
  const w=exhibit([0,.62,0,8.92,6.4,.32,.27])
  const magnet=w.detail('magnet',[0,0,0],[0,-.69,0,8.9,3.64,.36,.29])
  const coil=w.detail('coil',[0,-.9,1.2],[0,-.94,0,4.6,4.09,.78,.32])
  const dial=w.detail('emf',[0,2.33,0],[0,1.99,0,4.12,2.84,.17,.14])
  for(const s of [-1,1])cyl(magnet,s<0?blue:red,.474,1.32,.66*s,0,0,48,'x')
  const spool=group(coil,null,0,-.94,0)
  spool.rotation.z=-PI/2
  winding(spool,1.06,1.86,9,copper,.083)
  for(const s of [-1,1])wire(coil,[[.93*s,-2,0],[1.66*s,-2,0],[1.66*s,1.24,0],[1.4*s,1.24,0]])
  box(dial,casework,3.56,2.27,.49,0,1.95,-.32)
  const face=group(dial,null,0,1.16,0)
  scale(face,1.66,1.06)
  const arm=pointer(face,1.52)
  w.motion.push(t=>{
    const {x,emf}=signal(t)
    magnet.position.set(x,-.94,0)
    arm.rotation.z=-emf*.77
  })
  return w
}
