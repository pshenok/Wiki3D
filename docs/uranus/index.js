import {T,model,mesh,group,bead,bar,ink,tau} from '../lib/forms.js'
import {globe} from '../jupiter/index.js'
const {sin,cos,abs,min,max,PI}=Math
export function create(){
  const {root,part,targets}=model()
  const tilt=group(root)
  tilt.rotation.z=97.77*PI/180
  const axis=part('tilt',[-2.72,0,0]),planet=part('planet',null,tilt)
  const rings=part('rings',[2.55,0,.16],tilt),moon=part('miranda',null,tilt)
  globe(planet,1.62,(x,y,z)=>{
    const n=.5+.15*cos(26*y+.36*cos(13*x+4*z))+.065*cos(72*y)+.26*y
    const c=new T.Color(0x2997bb).lerp(new T.Color(0x95f4ee),n)
    c.lerp(new T.Color(0xdaffff),max(0,abs(y)-.66)*1.89)
    return [c,.019*(1-y*y)]
  },122)
  globe(moon,.214,(x,y,z)=>{
    const q=8*x+6*y+3.3*abs(3*z+2*x)
    const h=.012*sin(64*x+8*y)+.014*cos(37*z-8*y)
    const c=new T.Color(0xada6a4).lerp(new T.Color(0x4c5173),.33+.17*sin(q)+.27*cos(4*q))
    return [c,h+.01*sin(q)]
  },92)
  for(let j=0;j<13;j++){
    const r=j<11?1.98+.64*(j/10)**1.6:2.87+.22*(j-11)
    const m=ink(j===12?0x69b8ff:j===11?0xf5916b:0xbed1db,j===10?.98:.59)
    mesh(rings,m,new T.TorusGeometry(r,j===10?.043:.008+.005*(j%2),6,156)).rotation.x=PI/2
  }
  mesh(root,ink(0xffc763,.5),new T.TorusGeometry(2.88,.009,6,150)).rotation.x=PI/2
  for(const sign of [-1,1]){
    for(let j=0;j<10;j++){
      const d=sign*(1.68+.201*j)
      const v=t=>[-t*sin(tilt.rotation.z),t*cos(tilt.rotation.z),0]
      bar(axis,ink(0xffcf71),.019,v(d),v(d+sign*.14),7)
    }
  }
  mesh(tilt,ink(0x89c4e6,.29),new T.TorusGeometry(3.67,.011,6,158)).rotation.x=PI/2
  function update(t=0,id=''){
    planet.rotation.y=t*.39
    const q=.59+.193*t
    moon.position.set(3.67*cos(q),0,-3.67*sin(q))
    moon.rotation.y=q
    planet.visible=id!=='miranda'
    rings.visible=id!=='miranda'&&id!=='planet'
    axis.visible=!id||id==='tilt'
    moon.visible=!id||id==='miranda'
    for(const g of [root,tilt])for(const obj of g.children)if(obj.isMesh)obj.visible=!id||id==='tilt'
  }
  function view(id,aspect=1){
    if(id==='miranda')return {center:moon.position.clone().applyQuaternion(tilt.quaternion).toArray(),span:.626,yaw:-.16,pitch:.15}
    const span=id==='planet'?4.27:id==='rings'?7.05:8.76
    return {center:[0,0,0],span:span*min(1,max(.91,aspect)),yaw:id==='rings'?.99:.575,pitch:id==='tilt'?.057:.294}
  }
  update()
  return {root,targets,update,view}
}
