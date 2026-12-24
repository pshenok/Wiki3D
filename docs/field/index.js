import * as T from '../lib/three.module.min.js'

const {sin,cos,PI,atan2}=Math,tau=PI*2
const V=(...p)=>new T.Vector3(...p)
const flat=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1,side:T.DoubleSide})
const metal=(color,m=.27)=>new T.MeshStandardMaterial({color,roughness:.34,metalness:m,side:T.DoubleSide})
const steel=metal(0xd4deec,.65),brass=metal(0xffb74d,.63),dark=metal(0x1d2d45,.18)
const white=flat(0xffffff)
function add(g,geo,m,p=V()){
  const obj=new T.Mesh(geo,m)
  obj.position.copy(p)
  g.add(obj)
  return obj
}
function box(g,p,w,h,d,m){return add(g,new T.BoxGeometry(w,h,d),m,p)}
function label(g,north){
  const x=north?-1.02:1.02
  const mark=(u,v,w,h,a=0)=>box(g,V(x+u,v,.481),w,h,.018,white).rotation.z=a
  if(north){
    mark(-.19,0,.089,.57)
    mark(.19,0,.089,.57)
    mark(0,0,.088,.655,.628)
  }else{
    for(const y of [-.235,0,.235])mark(0,y,.432,.088)
    mark(-.174,.12,.084,.255)
    mark(.174,-.12,.084,.255)
  }
}
function pole(g,north){
  const s=north?-1:1
  const color=metal(north?0xf83947:0x2e82ff,.16)
  box(g,V(.891*s,0,0),1.776,.984,.951,color)
  box(g,V(1.795*s,0,0),.055,.949,.924,steel)
  box(g,V(1.715*s,0,0),.042,.994,.966,steel)
  label(g,north)
}
// Numerical streamlines of an idealized exterior field, represented by a
// pair of opposite effective poles INSIDE the bar. The reverse path through
// its interior is hidden. Reflect the left half to keep symmetry exact.
const h=1.745
function field(p){
  const a=V(p.x+h,p.y,0),b=V(p.x-h,p.y,0)
  return a.multiplyScalar(1/a.length()**3).sub(b.multiplyScalar(1/b.length()**3)).normalize()
}
function meridian(deg){
  const a=deg*PI/180
  let p=V(-h+.127*cos(a),.127*sin(a),0)
  const points=[]
  for(let j=0;j<160&&p.x<0;j++){
    points.push(p)
    const midpoint=p.clone().addScaledVector(field(p),.033)
    p=p.clone().addScaledVector(field(midpoint),.066)
  }
  const middle=V(0,p.y,0)
  const other=points.slice().reverse().map(p=>V(-p.x,p.y,0))
  return new T.CatmullRomCurve3([...points,middle,...other])
}
function compass(g){
  function bezel(r,d,z,m){add(g,new T.CylinderGeometry(r,r,d,56),m,V(0,0,z)).rotation.x=PI/2}
  bezel(.662,.153,.01,dark)
  bezel(.639,.116,.081,brass)
  bezel(.587,.047,.139,dark)
  for(const r of [.302,.568,.667])add(g,new T.TorusGeometry(r,.011,6,56),r===.667?brass:steel,V(0,0,.16))
  for(let i=0;i<36;i++){
    const a=i*tau/36
    box(g,V(.513*cos(a),.513*sin(a),.173),i%3===0?.113:.052,.018,.014,i%3===0?brass:white).rotation.z=a
  }
  const needle=new T.Group()
  g.add(needle)
  for(const i of [-1,1]){
    const shape=new T.Shape([new T.Vector2(0,-.115),new T.Vector2(.49*i,0),new T.Vector2(0,.115)])
    add(needle,new T.ExtrudeGeometry(shape,{depth:.024,bevelEnabled:false}),i>0?flat(0xff4545):white,V(0,0,.209))
  }
  bezel(.071,.063,.252,brass)
  return needle
}
export function create(){
  const root=new T.Group(),targets={}
  function part(key,p){
    const g=targets[key]=new T.Group()
    g.userData.anchor=p
    root.add(g)
    return g
  }
  const north=part('north',[-1.38,0,.51]),south=part('south',[1.35,0,.51])
  const lines=part('lines',[0,-2.8,0]),dial=part('compass',[0,0,.2])
  pole(north,true)
  pole(south,false)
  box(root,V(),.034,.992,.964,steel)
  const needle=compass(dial)
  const guide=meridian(85)
  const up=V(0,1,0)
  for(let j=0;j<6;j++){
    const plane=new T.Group()
    lines.add(plane)
    plane.rotation.x=j*PI/3
    const primary=j%3===0
    for(const angle of primary?[53,71,85]:[58,78]){
      const curve=meridian(angle)
      const m=flat(primary?0x4ddceb:0x66a8e9,primary?.98:.46)
      add(plane,new T.TubeGeometry(curve,62,primary?.016:.011,5),m)
      for(const u of [.248,.752]){
        const size=primary?.065:.055
        const head=add(plane,new T.ConeGeometry(size,.18,9),flat(0xc7fffc,primary?1:.89),curve.getPointAt(u))
        head.quaternion.setFromUnitVectors(up,curve.getTangentAt(u))
      }
    }
  }
  function update(t=0,id=''){
    const u=.5+.23*sin(t*.72)
    guide.getPointAt(u,dial.position)
    const v=field(dial.position)
    needle.rotation.z=atan2(v.y,v.x)
    dial.visible=!id||id==='compass'||id==='lines'
  }
  function view(id){
    if(id==='compass')return {center:dial.position.toArray(),span:3.12,yaw:.014,pitch:.18}
    if(id==='south'||id==='north')return {center:[id==='north'?-1.55:1.55,0,0],span:4.47,yaw:id==='north'?-.48:.48,pitch:.18}
    return {center:[0,0,0],span:7.66,yaw:-.15,pitch:.061}
  }
  update()
  return {root,targets,update,view}
}
