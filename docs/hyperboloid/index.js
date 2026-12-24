import {T,model,mesh,bar,bead,path,ink,metal,tau} from '../lib/forms.js'
const {sin,cos,sqrt,PI}=Math
const waist=1.097,half=2.37,k=.782
const radius=y=>sqrt(waist**2+(k*y)**2)
export function create(){
  const {root,targets,part}=model()
  const family=part('rulings',[0,1.72,1.735]),rings=part('sections'),profile=part('profile',[-waist,0,0])
  const boundary=metal(0x6e8fab)
  const edge=radius(half)
  for(const y of [-half,half])mesh(root,boundary,new T.TorusGeometry(edge,.077,8,94),0,y,0).rotation.x=PI/2
  // Both signs lie on x² + z² = waist² + k² y².
  for(const side of [-1,1]){
    const wire=metal(side>0?0x22c3ed:0xff9349)
    for(let j=0;j<27;j++){
      const q=j*tau/27
      const at=y=>[waist*cos(q)+side*k*y*sin(q),y,waist*sin(q)-side*k*y*cos(q)]
      bar(family,wire,.024,at(-half),at(half),7)
      for(const y of [-half,half])bead(family,wire,.093,...at(y),8)
    }
    path(profile,ink(0xf9f4b9),u=>{
      const y=half*(2*u-1)
      return [side*radius(y),y,0]
    },.039,79)
  }
  const slice=mesh(rings,ink(0xff50a3),new T.TorusGeometry(1,.029,8,92))
  slice.rotation.x=PI/2
  const disk=mesh(rings,ink(0xff47aa,.184),new T.CircleGeometry(1,79))
  disk.rotation.x=PI/2
  function update(t=0,id=''){
    const y=2.26*sin(.644*t+.21),r=radius(y)
    rings.position.y=y
    rings.userData.anchor=[r,0,0]
    slice.scale.set(r,r,1)
    disk.scale.setScalar(r)
    family.visible=id!=='profile'
    profile.visible=id!=='rulings'
    rings.visible=!id||id==='sections'
  }
  function view(id){
    return {center:[0,0,0],span:id==='profile'?6.1:7.19,yaw:id==='profile'?0:.39,pitch:id==='sections'?.78:id==='profile'?0:.26}
  }
  update()
  return {root,targets,update,view}
}
