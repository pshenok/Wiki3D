import * as T from '../lib/three.module.min.js'

const {sin,cos,PI}=Math
const V=(...p)=>new T.Vector3(...p)
const flat=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1,side:T.DoubleSide})
const matte=color=>new T.MeshStandardMaterial({color,roughness:.63,side:T.DoubleSide})
const level=x=>-.066*x*x
function add(g,geo,m,x=0,y=0,z=0){
  const o=new T.Mesh(geo,m)
  o.position.set(x,y,z)
  g.add(o)
  return o
}
// Curved atmospheric section with deliberately nonuniform vertical scale.
function layer(g,low,high,color){
  const geo=new T.BoxGeometry(6.8,high-low,1.34,60,1,2)
  const p=geo.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+level(p.getX(i))+.5*(high+low))
  geo.computeVertexNormals()
  add(g,geo,matte(color))
  const points=Array.from({length:61},(_,i)=>V(i*6.8/60-3.4,high+level(i*6.8/60-3.4),.68))
  add(g,new T.TubeGeometry(new T.CatmullRomCurve3(points),61,.011,5),flat(0xbcecff,.64))
}
export function create(){
  const root=new T.Group(),targets={}
  const ids=['troposphere','stratosphere','mesosphere','thermosphere','exosphere']
  const levels=[-2.46,-1.37,-.21,.86,2.18,3.36]
  layer(root,-2.84,-2.46,0x16558e)
  const accents=[-1.75,1.53,-.89,1.4,-1.08]
  ids.forEach((key,i)=>{
    const g=targets[key]=new T.Group()
    root.add(g)
    const x=accents[i]
    g.userData.anchor=[x,.5*(levels[i]+levels[i+1])+level(x),.73]
    layer(g,levels[i],levels[i+1],[0x77d7fa,0x379aff,0x4852b4,0x362772,0x20194d][i])
  })
  const [low,middle,meso,thermo,high]=Object.values(targets)
  for(let i=0;i<18;i++){
    const x=i*.33-2.73,r=.09+.37*(.5+.5*sin(13*i))
    add(root,new T.ConeGeometry(r,r*1.39,6),matte(0x2b845e),x,level(x)-2.33,.792)
    add(root,new T.ConeGeometry(r*.42,r*.62,6),matte(0xe1f6fb),x,level(x)-2.33+.4*r,.792)
  }
  const clouds=new T.Group()
  low.add(clouds)
  for(const x of [-2.29,-1.82,-.26,1.89,2.27]){
    for(let i=0;i<6;i++){
      const u=x+.159*i-.39
      const o=add(clouds,new T.SphereGeometry(.157,11,8),matte(0xe2f7ff),u,level(u)-1.94+.086*sin(i),.85+.12*cos(4*i))
      o.scale.set(1.5,1.11+.31*sin(i),1)
    }
  }
  const balloon=new T.Group()
  middle.add(balloon)
  add(balloon,new T.SphereGeometry(.251,24,16),matte(0xffbc54),0,.18).scale.y=1.18
  add(balloon,new T.CylinderGeometry(.008,.009,.24,6),flat(0xffffff),0,-.19)
  add(balloon,new T.BoxGeometry(.164,.115,.097),matte(0xd0642c),0,-.365)
  const meteor=new T.Group()
  meso.add(meteor)
  add(meteor,new T.SphereGeometry(.091,16,12),flat(0xfff8c4),-.062,-.027,.062)
  for(const [r,d,c,a] of [[.135,1.37,0xff601d,.72],[.074,1.04,0xffc841,.97],[.037,.72,0xffffbc,1]]){
    add(meteor,new T.ConeGeometry(r,d,12),flat(c,a),d*.455,d*.202,0).rotation.z=-1.15
  }
  const curtains=[]
  for(let j=0;j<93;j++){
    const x=-2.71+j*.058
    const o=add(thermo,new T.CylinderGeometry(.021,.054,1,6),flat(j%4===0?0x6dfffd:0x3afda9,.79),x,0,.98+.197*sin(3.12*x))
    curtains.push(o)
  }
  const sat=new T.Group()
  high.add(sat)
  add(sat,new T.BoxGeometry(.49,.47,.41),matte(0xffbb42))
  add(sat,new T.CylinderGeometry(.091,.091,.42,12),matte(0xd8e7f1),0,.21,.03)
  for(const s of [-1,1]){
    add(sat,new T.BoxGeometry(.88,.42,.044),matte(0x91bee4),s*.69,0,0)
    for(let i=0;i<6;i++)for(const j of [-1,1])add(sat,new T.BoxGeometry(.121,.172,.066),matte(0x1761db),s*(.34+i*.14),j*.097,.006)
  }
  function update(t=0){
    clouds.position.x=.11*sin(t*.75)
    balloon.position.set(1.53,-.83+level(1.53)+.038*sin(t),.996)
    const u=t*.292+.56-Math.floor(t*.292+.56),x=1.29-4.17*u
    meteor.position.set(x,.79-.9*u+level(x),1)
    meteor.scale.setScalar(Math.min(1,u*7,(1-u)*7))
    meteor.rotation.z=-.25-.14*x
    for(const [i,o] of curtains.entries()){
      const x=o.position.x
      o.scale.y=.618+.206*sin(.29*i+t)+.127*cos(.41*i-t)
      o.position.y=level(x)+1.38+.166*sin(x*3.12+.49*t)
    }
    sat.position.set(-.45-1.256*cos(.34*t+.97),0,1)
    sat.position.y=level(sat.position.x)+2.79
    sat.rotation.z=-.126*sat.position.x
    high.userData.anchor=sat.position.toArray()
    meso.userData.anchor=meteor.position.toArray()
  }
  function view(id,aspect=1){
    const i=ids.indexOf(id)
    const x=id==='mesosphere'?meteor.position.x+.13:id==='exosphere'?sat.position.x:accents[i]
    if(i>=0)return {center:[x,level(x)+.5*(levels[i]+levels[i+1]),.65],span:4.42/Math.min(1.65,Math.max(1,aspect)),yaw:-.19,pitch:.09}
    return {center:[0,-.08,0],span:8.27,yaw:.27,pitch:.21}
  }
  update()
  return {root,targets,update,view}
}
