import * as T from '../lib/three.module.min.js'

// Sample four ion centers per axis. Even parity is the fcc chloride
// sublattice, odd parity the interpenetrating fcc sodium sublattice.
const vec=(i,j,k)=>new T.Vector3(i-.5,j-.5,k-.5)
const up=new T.Vector3(0,1,0)
const solid=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.31,metalness:.14,...extra})
function add(g,geo,m,p){
  const obj=new T.Mesh(geo,m)
  obj.position.copy(p)
  g.add(obj)
  return obj
}

export function create(){
  const root=new T.Group(),targets={},ions=[],guides=[]
  function group(id,anchor){
    const g=targets[id]=new T.Group()
    g.userData.anchor=anchor.toArray()
    root.add(g)
    return g
  }
  const chloride=group('chloride',vec(0,2,2))
  const sodium=group('sodium',vec(-1,1,1))
  const lattice=group('lattice',vec(2,-.5,2))
  const cell=group('cell',vec(2,2,1.5))
  const blue=solid(0x318bfc,{emissive:0x1748a2,emissiveIntensity:.31})
  const green=solid(0x5ce4b5,{emissive:0x096049,emissiveIntensity:.23})
  const silver=solid(0xb1c9ea,{metalness:.45,roughness:.4})
  const amber=solid(0xffbb47,{emissive:0xf59d17,emissiveIntensity:.78})
  const balls=new T.SphereGeometry(1,22,15)
  const rods=new T.CylinderGeometry(.031,.031,1,8,1,true)
  const cubeEdge=new T.CylinderGeometry(.046,.046,2,12,1,true)
  const axes=[new T.Vector3(1,0,0),up,new T.Vector3(0,0,1)]
  function stick(g,geom,m,p,d){
    const s=add(g,geom,m,p)
    s.quaternion.setFromUnitVectors(up,d)
    return s
  }
  for(let i=-1;i<=2;i++)for(let j=-1;j<=2;j++)for(let k=-1;k<=2;k++){
    const odd=(i+j+k)&1
    const p=vec(i,j,k)
    const obj=add(odd?sodium:chloride,balls,odd?blue:green,p)
    obj.scale.setScalar(odd?.225:.348)
    ions.push(obj)
    for(const d of axes){
      if(p.dot(d)>1.4)continue
      const other=p.clone().add(d)
      const rod=stick(lattice,rods,silver,p.clone().lerp(other,.5),d)
      guides.push({rod,p,other})
    }
  }
  // Each highlighted conventional unit cell spans two nearest-neighbor steps.
  for(let a=0;a<3;a++)for(const i of [0,2])for(const j of [0,2]){
    const x=[0,0,0]
    x[a]=1;x[(a+1)%3]=i;x[(a+2)%3]=j
    stick(cell,cubeEdge,amber,vec(...x),axes[a])
  }
  const centers={sodium:vec(1,1,1),chloride:vec(0,1,1),cell:vec(1,1,1)}
  function update(t=0,id=''){
    const center=centers[id]
    sodium.userData.anchor=(id==='sodium'?centers.sodium:vec(-1,1,1)).toArray()
    const near=p=>!center || (id==='cell'
      ? Math.min(p.x,p.y,p.z)>-1
      : p.distanceToSquared(center)<=1)
    cell.visible=!id||id==='cell'
    for(const ion of ions)ion.visible=near(ion.position)
    for(const {rod,p,other} of guides)rod.visible=near(p)&&near(other)
    root.rotation.y=.31*Math.sin(.37*t)
    root.rotation.x=.08*Math.sin(.46*t)
    amber.emissiveIntensity=.71+.25*Math.sin(1.7*t)
  }
  function view(id){
    const center=(centers[id]||new T.Vector3()).clone().applyQuaternion(root.quaternion).toArray()
    const single=id==='sodium'||id==='chloride'
    return {center,span:single?3.42:id==='cell'?4.86:6.68,yaw:.55,pitch:.39}
  }
  update()
  return {root,targets,update,view}
}
