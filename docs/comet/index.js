import * as T from '../lib/three.module.min.js'

const {PI,sin,cos,max,min,sqrt}=Math,tau=2*PI
const V=(...p)=>new T.Vector3(...p)
const flat=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1})
function add(g,geo,m,p){
  const o=new T.Mesh(geo,m)
  if(p)o.position.copy(p)
  g.add(o)
  return o
}
// Deterministic dot products deform both sides of a sphere at its seam.
// This is an invented double-lobed nucleus, with pits and rough relief.
function nucleus(g){
  const stone=new T.SphereGeometry(1,82,56)
  const p=stone.attributes.position
  const c=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const n=sin(9*x+cos(11*y)+sin(8*z))+sin(5*z+cos(x*16)+sin(8*y))
    const fine=sin(34*x+sin(20*y)+sin(41*z))*cos(42*z-31*y)
    const ridge=.067*n+.041*fine+.028*sin(66*y+cos(38*x))
    const waist=.77+.13*x-.24*Math.exp(-((x+.16)**2)/.043)
    p.setXYZ(i,x*(1.14+ridge),y*(waist+ridge),z*(waist*1.08+ridge))
    const v=max(.055,.62+.17*n+.22*fine+.27*sin(x*29+cos(y*37)*2+sin(z*26)))
    c.push(v,v,v)
  }
  stone.computeVertexNormals()
  stone.setAttribute('color',new T.Float32BufferAttribute(c,3))
  add(g,stone,new T.MeshStandardMaterial({color:0xc1bcc0,roughness:.99,vertexColors:true,flatShading:true}))
}
function plume(g){
  const shape=new T.IcosahedronGeometry(1,3)
  for(let i=0;i<9;i++){
    const s=1.11+i*.106
    const o=add(g,shape,flat(i<3?0xb5fff7:0x28eabd,.09*(1-i/9)),V(.17+i*.03,.04,0))
    o.scale.set(s*1.19,s,s)
    // Keep the solid nucleus pickable through the transparent coma.
    o.raycast=function(ray,hits){
      if(ray.ray.distanceToPoint(g.position)>.96)T.Mesh.prototype.raycast.call(this,ray,hits)
    }
  }
}
// Both paths start at the coma. The plasma axis stays anti-solar. An
// expanding fan of grains curves away from that axis toward the orbit.
function stream(ion,u,width=0,depth=0){
  const d=ion?9.12:8.46
  const spread=ion?.15+.42*u:.15+1.68*u-.95*u*u
  return V(d*u,ion?2.67*u:1.02*u-3.69*u*u,0).add(V(0,width*spread,depth*spread))
}
function tail(g,ion,random){
  const colors=ion?[0xd1ffff,0x6be6ff,0x50bdff,0x289dff,0x2666ee]:[0xfff5cc,0xffdb9c,0xffbf7b,0xf09954,0xf49e5d]
  // Nested, tapered shells have a denser axis. Segmenting along the
  // flow allows each section to fade independently on the CPU renderer.
  for(let shell=0;shell<5;shell++){
    const h=1.09-.046*shell
    const r=[.13,.36,.65,1.03,1.51][shell]
    const slices=14
    for(let j=0;j<slices;j++){
      const positions=[],indices=[]
      for(let s=0;s<=1;s++){
        const u=h*(j+s)/slices
        const scale=r*(.7+.3*sin(u*PI))
        for(let k=0;k<=10;k++){
          const a=tau*k/10
          positions.push(...stream(ion,u,scale*sin(a),scale*cos(a)).toArray())
          if(k&&s===1){
            const n=positions.length/3-1
            indices.push(n-12,n-1,n,n-12,n,n-11)
          }
        }
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
      geo.setIndex(indices)
      geo.computeVertexNormals()
      const m=flat(colors[shell],(.22-.028*shell)*(1-j/slices)**.76)
      m.side=T.DoubleSide
      add(g,geo,m)
    }
  }
  for(let i=0;i<22;i++){
    const offset=(random()-.5)*2.3,z=random()-.5,wave=random()*5
    const length=.49+.6*random(),pts=[]
    for(let j=0;j<17;j++){
      const u=j*length/16
      pts.push(stream(ion,u,offset+.13*sin(8*u+wave),z+.073*sin(16*u+wave)))
    }
    add(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.008+.012*random(),4),flat(colors[i%5],.13+.13*random()))
  }
  const specks=[]
  const seed=new T.IcosahedronGeometry(1,0)
  const materials=colors.map(k=>flat(k))
  for(let i=0;i<(ion?138:266);i++){
    const o=add(g,seed,materials[i%5])
    specks.push({o,u:random(),k:random(),y:(random()+random()-1)*(ion?2.4:2.9),z:(random()-.5)*2.8,r:.009+.026*random()})
  }
  return t=>{
    for(const {o,u,k,y,z,r} of specks){
      const x=(u+t*(ion?.19:.088)*(.8+.5*k))%1
      o.position.copy(stream(ion,x,y,z))
      const size=r*min(1,(1-x)*6)*min(1,x*12)
      o.scale.set(size*(ion?2.5:1),size,size)
    }
  }
}
export function create(){
  const root=new T.Group(),targets={}
  let seed=8187
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
  function part(id,p){
    const o=targets[id]=new T.Group()
    o.userData.anchor=p.toArray()
    root.add(o)
    return o
  }
  const rock=part('nucleus',V(-.71,0,.11))
  const coma=part('coma',V(.15,1.36,.1))
  const dust=part('dust',stream(false,.81))
  const plasma=part('ions',stream(true,.69))
  nucleus(rock)
  plume(coma)
  const dustFlow=tail(dust,false,random),ionFlow=tail(plasma,true,random)
  const jets=[],dot=new T.IcosahedronGeometry(1,0)
  const sparkle=flat(0xcafef6)
  for(let i=0;i<170;i++){
    const a=random()*tau,speed=.39+random()*.46
    const d=V(-.7-random()*.4,sin(a)*1.1,cos(a)*1.1).normalize()
    const o=add(coma,dot,sparkle)
    jets.push({o,d,speed,t0:random()})
  }
  function update(t=0,id=''){
    rock.rotation.set(.17*t,.22*t,.73)
    coma.visible=id!=='nucleus'
    dust.visible=!id||id==='dust'||id==='coma'
    plasma.visible=!id||id==='ions'||id==='coma'
    if(dust.visible)dustFlow(t)
    if(plasma.visible)ionFlow(t)
    for(const {o,d,speed,t0} of jets){
      const u=(t*speed+t0)%1
      o.position.copy(d).multiplyScalar(.72+u*1.34)
      o.position.x+=u*u*1.24
      o.scale.setScalar(.038*(1-u))
    }
  }
  function view(id,aspect=1){
    if(id==='nucleus')return {center:[0,0,0],span:3.16,yaw:.16,pitch:.13}
    if(id==='coma')return {center:[.16,0,0],span:5.39,yaw:.42,pitch:.12}
    if(id==='dust'||id==='ions')return {center:[3.75,id==='dust'?-.72:.58,0],span:12.33/min(1.92,max(1,aspect)),yaw:.22,pitch:.23}
    return {center:[3.62,-.13,0],span:12.9/min(1.74,max(1,aspect)),yaw:.18,pitch:.18}
  }
  update()
  return {root,targets,update,view}
}
