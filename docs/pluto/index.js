import {T,model,mesh,bar,bead,ink,group,tau,path} from '../lib/forms.js'
import {globe} from '../jupiter/index.js'
const {sin,cos,abs,min,max,PI}=Math
export function create(){
  const {root,targets,part}=model()
  const planet=part('pluto'),charon=part('charon'),center=part('barycenter'),lock=part('locking')
  const traces=group(root)
  globe(planet,.56,(x,y,z)=>{
    const q=cos(15*x+sin(17*z))+sin(8*y+2*z)+.27*cos(53*x+38*y)
    const p=x*1.92,v=y*2+.28
    const heart=(p*p+v*v-1)**3-p*p*v**3<.063*q&&z>0
    const c=heart?new T.Color(0xf2e7cf):new T.Color(0x833e2a).lerp(new T.Color(0xd1a17b),.47+.21*q)
    return [c.multiplyScalar(.84+.094*q),.006*q]
  },126)
  globe(charon,.285,(x,y,z)=>{
    const q=cos(23*x+2*cos(31*y))+sin(19*z-2*x)+.41*sin(51*x+26*y)
    return [new T.Color(y>.68+.088*q?0x823f32:0xa6a8aa).multiplyScalar(.86+.121*q),.013*q]
  },89)
  for(const sign of [-1,1]){
    bar(center,ink(0xffce41),.025,[-.12,0,-.12*sign],[.12,0,.12*sign],10)
  }
  bead(center,ink(0xffd653),.052,0,0,0,12)
  const track=mesh(center,ink(0xf4bc6d,.75),new T.TorusGeometry(.876,.009,6,127))
  track.rotation.x=PI/2
  for(let j=0;j<11;j++){
    const x=-.876+.612+.655*j
    bar(lock,ink(0xc4e5ff,.91),.011,[x,0,0],[x+.397,0,0])
  }
  for(const [g,x] of [[planet,.56],[charon,-.285]])bead(g,ink(0x57fffb),.052,x,0,0,12)
  lock.userData.anchor=[2.56,0,0]
  const r=7.205
  path(traces,ink(0x94b8f1,.73),u=>[r*cos(.65*(u-.5)),0,-r*sin(.65*(u-.5))],.012,96)
  let phase=0
  function update(t=0,id=''){
    phase=.134*t-.085
    for(const [obj,x] of [[planet,-.876],[charon,r]]){
      obj.position.set(x*cos(phase),0,-x*sin(phase))
      obj.rotation.y=phase
    }
    traces.rotation.y=lock.rotation.y=phase
    center.visible=!id||id==='barycenter'
    traces.visible=!id||id==='locking'
    lock.visible=!id||id==='locking'
    planet.visible=id!=='charon'
    charon.visible=id!=='pluto'
  }
  function view(id,aspect=1){
    if(id==='pluto'||id==='charon'){
      const a=targets[id]
      return {center:a.position.toArray(),span:id==='pluto'?1.58:.81,pitch:.12,yaw:phase-.08}
    }
    if(id==='barycenter')return {center:[-.11,0,0],span:3.7,pitch:1.17,yaw:.06}
    const angle=id==='locking'?phase:.05
    const d=3.08
    return {center:[d*cos(phase),0,-d*sin(phase)],span:min(1,aspect)*max(10.42/aspect,id?5.64:6.37+3.69*abs(sin(phase-angle))),pitch:id?1.38:.863,yaw:angle}
  }
  update()
  return {root,targets,update,view}
}
