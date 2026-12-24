import * as T from '../lib/three.module.min.js'

const V=(...p)=>new T.Vector3(...p)
const {sin,cos,min,max}=Math
const shade=(color,emissive=0)=>new T.MeshStandardMaterial({color,roughness:.9,emissive,side:T.DoubleSide,flatShading:true})
const bright=color=>new T.MeshBasicMaterial({color})
function add(g,geo,m,x=0,y=0,z=0){
  const o=new T.Mesh(geo,m)
  g.add(o);o.position.set(x,y,z)
  return o
}
function block(g,coords,m){
  const polygon=new T.Shape(coords.map(([x,y])=>new T.Vector2(x,y)))
  add(g,new T.ExtrudeGeometry(polygon,{depth:2.64,bevelEnabled:false}),m,0,0,-1.32)
}
const plate=x=>.221-.075*Math.log1p(Math.exp((x+1.31)*10))
const v=x=>.681+.038*sin(8*x)+.012*cos(14*x)
function edge(a,b,h){return Array.from({length:61},(_,i)=>{const x=a+(b-a)*i/60;return [x,h(x)]})}
export function create(){
  const root=new T.Group(),targets={},motion=[]
  function part(key,p){
    const o=targets[key]=new T.Group()
    root.add(o);o.userData.anchor=p
    return o
  }
  const sea=part('trench',[-.495,-.229,1.346]),slab=part('slab',[.57,-1.48,1.33])
  const mantle=part('mantle',[1.49,-.487,1.361]),vent=part('volcano',[1.891,1.747,.12])
  // The oceanic plate bends into the mantle. Build the two sides of
  // each interface from identical samples to avoid thin air gaps.
  const trench=-.46,deep=2.19,slope=plate(trench)
  const shore=trench+(.508-slope)/1.46
  const toe=trench+(.68-slope)/1.46
  const upper=edge(-4,trench,plate).concat(edge(trench,deep,plate).slice(1))
  const offset=d=>upper.map(([x,y])=>[x,y-d])
  const lower=offset(.41)
  block(slab,[...upper,...offset(.107).reverse()],shade(0x88c5d9))
  block(slab,[...offset(.107),...lower.slice().reverse()],shade(0x455a72))
  block(sea,[...edge(-4,trench,plate),[shore,.508],[-4,.508]],shade(0x1674b2))
  block(mantle,[...lower,[deep,-2.94],[-4,-2.94]],shade(0xbf4b2c))
  block(mantle,[...edge(trench,deep,plate),[deep,-2.94],[4,-2.94],[4,.15],[toe,.16]],shade(0xe98339))
  block(root,[[trench,slope],[toe,.16],[4,.15],...edge(toe,4,x=>v(x)-.079).reverse()],shade(0x83564b))
  block(root,[...edge(toe,4,x=>v(x)-.079),...edge(toe,4,v).reverse()],shade(0x61995f))
  const seaBed=shade(0x9ac6c2)
  for(let i=0;i<33;i++){
    const x=-3.8+1.64*(1+sin(13*i))
    add(sea,new T.SphereGeometry(.08,8,5),seaBed,x,.514,cos(i*7.3)*1.16).scale.set(1.41,.082,.29)
  }
  for(let i=0;i<12;i++){
    const o=add(slab,new T.ConeGeometry(.061,.15,7),bright(0xcbefff))
    motion.push(t=>{
      const x=-3.91+5.994*((i/12+.029*t)%1)
      o.position.set(x,plate(x)-.27,1.363)
      o.rotation.z=Math.atan((plate(x+.05)-plate(x-.05))*10)-Math.PI/2
    })
  }
  for(let i=0;i<19;i++){
    const o=add(mantle,new T.SphereGeometry(.034,8,6),bright(0x8cf5fc))
    motion.push(t=>{
      const x=.81+.87*(.5+.5*sin(1.72*i)),u=(i*.439+t*.233)%1
      o.position.set(x+.077*sin(u*8),plate(x)+.054+u*(-.54-plate(x)),1.37)
    })
  }
  const center=1.862
  const melt=shade(0xff6c18,0xe93900)
  const magma=add(mantle,new T.SphereGeometry(.44,24,14),melt,center,-.363,1.327)
  magma.scale.set(1.53,.532,.19)
  add(vent,new T.CylinderGeometry(.23,1.199,1.37,19),shade(0x765349),center,1.26)
  add(vent,new T.CylinderGeometry(.215,.56,.441,19),shade(0x473336),center,1.749)
  add(vent,new T.CylinderGeometry(.189,.19,.056,18),melt,center,1.966)
  const path=new T.CatmullRomCurve3([V(center,-.35,1.39),V(1.748,.106,1.39),V(1.933,.604,1.39),V(center,.735,.31),V(center,1.96,0)])
  add(vent,new T.TubeGeometry(path,32,.07,9),melt)
  for(let i=0;i<14;i++){
    const o=add(vent,new T.IcosahedronGeometry(.081,1),bright(0xffc44f))
    motion.push(t=>path.getPoint((i/14+t*.227)%1,o.position))
  }
  for(let i=0;i<16;i++){
    const o=add(vent,new T.IcosahedronGeometry(.196,1),shade(0xa69991))
    motion.push(t=>{
      const u=(t*.396+i*.431)%1
      o.position.set(center+.11*sin(i)+.433*u*u,2.126+.83*u,.1*cos(i))
      o.scale.setScalar((.65+u)*min(1,(1-u)*5,u*6))
    })
  }
  function update(t=0){for(const fn of motion)fn(t)}
  function view(id,aspect=1){
    const [x,y,z,w]=({trench:[-.52,.148,.91,3.61],slab:[-.74,-.876,1.11,6.9],mantle:[1.53,-.885,1.11,4.3],volcano:[1.87,1.03,.53,5.29]})[id]||[0,0,0,9.95]
    return {center:[x,y,z],span:w/min(id==='slab'?1.61:id?1.09:1.4,max(1,aspect)),yaw:id?-.07:-.293,pitch:id==='trench'?.466:.248}
  }
  update()
  return {root,targets,update,view}
}
