import * as T from '../lib/three.module.min.js'

// A paraxial thin lens in the plane x=0. Glass has extra thickness for
// visibility, but all three construction rays turn in the same plane.
const {sin,cos,PI,max,min}=Math,tau=2*PI
const f=2,height=1.29
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const up=V(0,1)
const flat=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1,side:T.DoubleSide})
const metal=color=>new T.MeshStandardMaterial({color,roughness:.34,metalness:.47})
function add(g,geo,m,p=V()){
  const o=new T.Mesh(geo,m)
  o.position.copy(p)
  g.add(o)
  return o
}
function rod(g,r,m){
  const o=add(g,new T.CylinderGeometry(r,r,1,8),m)
  return (a,b)=>{
    const v=b.clone().sub(a)
    o.position.lerpVectors(a,b,.5)
    o.scale.y=v.length()
    o.quaternion.setFromUnitVectors(up,v.normalize())
  }
}
function ring(g,r,d,m,x=0){
  const o=add(g,new T.TorusGeometry(r,d,8,84),m,V(x))
  o.rotation.y=PI/2
  return o
}
function biconvex(g){
  const rim=metal(0xd2eaff)
  ring(g,1.925,.055,rim)
  for(const s of [-1,1]){
    const curve=[]
    for(let i=0;i<=20;i++){
      const r=1.90*i/20
      curve.push(new T.Vector2(r,s*(.361-.092*r*r)))
    }
    add(g,new T.LatheGeometry(curve,68),flat(0x5ac7ff,.21)).rotation.z=-PI/2
    ring(g,1.845,.016,flat(0x8feeff),.056*s)
    for(const [a,b,k] of [[.54,1.26,.88],[1.62,2.72,.82],[-1.72,-.78,.94]]){
      const pts=[]
      for(let j=0;j<=20;j++){
        const angle=a+(b-a)*j/20,r=1.87*k
        pts.push(V(s*(.361-.092*r*r),r*cos(angle),r*sin(angle)))
      }
      add(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),20,.018,6),flat(0xd7fcff,.73))
    }
  }
  for(const a of [.20,PI+.20]){
    add(g,new T.BoxGeometry(.22,.38,.26),rim,V(0,1.92*cos(a),1.92*sin(a))).rotation.x=a
  }
}
function candle(g,projected=false){
  const plate=projected?flat(0x87eafb,.47):metal(0xd59543)
  const wax=projected?flat(0xffaa60,.68):new T.MeshStandardMaterial({color:0xff9e4f,roughness:.59})
  add(g,new T.CylinderGeometry(.289,.328,.105,40),plate,V(0,.054))
  add(g,new T.CylinderGeometry(.213,.228,.74,42),wax,V(0,.475))
  add(g,new T.TorusGeometry(.211,.024,7,36),wax,V(0,.845)).rotation.x=PI/2
  add(g,new T.CylinderGeometry(.013,.025,.135,8),flat(0x4b2e30),V(0,.896))
  for(const [v,c,a] of [[1.2,0xff8e18,.25],[1,0xffb92a,.85],[.63,0xfff4a3,1]]){
    const profile=[[0,0],[.064,.05],[.094,.11],[.088,.15],[.028,.28],[0,.36]].map(([r,y])=>new T.Vector2(r*v,y*v))
    add(g,new T.LatheGeometry(profile,19),flat(c,a),V(0,.925))
  }
}
export function create(){
  const root=new T.Group(),targets={}
  function group(k,p){
    const g=targets[k]=new T.Group()
    g.userData.anchor=p.toArray()
    root.add(g)
    return g
  }
  const object=group('object',V(0,.65))
  const lens=group('lens',V(.07,1.74))
  const focus=group('focus',V(f))
  const image=group('image',V(0,.54))
  biconvex(lens)
  candle(object)
  candle(image,true)
  image.rotation.z=PI
  for(let j=-26;j<=26;j++)rod(root,.009,flat(0x90aeca,.52))(V(.19*j-.059),V(.19*j+.059))
  for(const sign of [-1,1]){
    add(focus,new T.SphereGeometry(.077,18,12),flat(0xffe7a6),V(f*sign))
    add(focus,new T.SphereGeometry(.144,18,12),flat(0xffcd54,.25),V(f*sign))
    add(focus,new T.TorusGeometry(.18,.012,6,36),flat(0xffce54,.91),V(f*sign))
  }
  const rays=[0xffce4c,0xff6e55,0x60e8ff].map(color=>{
    const m=flat(color)
    const ball=add(root,new T.SphereGeometry(.045,10,8),flat(0xffffff))
    const a=rod(root,.016,m),b=rod(root,.016,m)
    const halo=flat(color,.14),c=rod(root,.043,halo),d=rod(root,.043,halo)
    return (p,q,r,u)=>{
      a(p,q);b(q,r);c(p,q);d(q,r)
      if(u<.5)ball.position.lerpVectors(p,q,u*2)
      else ball.position.lerpVectors(q,r,2*u-1)
    }
  })
  let distance,projection
  function update(t=0){
    distance=4.28+.62*cos(.47*t)
    projection=f*distance/(distance-f)
    object.position.x=-distance
    image.position.x=projection
    image.scale.setScalar(projection/distance)
    const a=V(-distance,height),b=V(projection,-height*projection/distance)
    const y=[height,0,b.y]
    rays.forEach((ray,i)=>ray(a,V(0,y[i]),b,(t*.315+.41)%1))
  }
  function view(id,aspect=1){
    const [x,y,w,yaw]=({
      lens:[0,0,5.06,.67],
      object:[-distance+1,.60,3.97,-.25],
      focus:[f,.32,5.61,.1],
      image:[projection-1,-.69,4.31,.21]
    })[id]||[0,0,11.06,.365]
    return {center:[x,y,0],span:w/min(id?1.12:1.98,max(1,aspect)),yaw,pitch:.135}
  }
  update()
  return {root,targets,update,view}
}
