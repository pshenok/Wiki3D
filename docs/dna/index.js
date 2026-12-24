import * as T from '../lib/three.module.min.js'

// A B-DNA diagram: rise and twist are approximate. Ring outlines are symbols
// for the two classes of bases. Each gold dash stands for one hydrogen bond.
const {sin,cos,PI}=Math
const radius=1.55, rise=.525, twist=2*PI/10.5
const colors={adenine:0xffab39,thymine:0xaf79ff,guanine:0xa1da45,cytosine:0xff5d8d}
const pairs=[['adenine','thymine'],['guanine','cytosine']]
const v=(...args)=>new T.Vector3(...args)
const vectorY=v(0,1,0)
function path(i,sign=1){
  return v(sign*radius*cos(twist*i),rise*i,-sign*radius*sin(twist*i))
}
const paints=new Map()
function paint(color){
  if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.31,metalness:.15}))
  return paints.get(color)
}
function mesh(group,geo,color,position){
  const item=new T.Mesh(geo,paint(color))
  item.position.copy(position)
  group.add(item)
  return item
}
function link(group,a,b,r,color){
  const d=b.clone().sub(a)
  const cylinder=new T.CylinderGeometry(r,r,d.length(),10,1)
  mesh(group,cylinder,color,a.clone().lerp(b,.5)).quaternion.setFromUnitVectors(vectorY,d.normalize())
}
function ring(n,r,rotation){
  const points=[]
  for(let j=0;j<n;++j){
    const a=2*PI*j/n+rotation
    points.push(new T.Vector2(r*cos(a),r*sin(a)))
  }
  const shape=new T.Shape(points)
  shape.holes.push(new T.Path(points.map(p=>p.clone().multiplyScalar(.43)).reverse()))
  const geo=new T.ExtrudeGeometry(shape,{depth:.096,bevelThickness:.03,bevelSize:.025,bevelSegments:2})
  // The ring planes are perpendicular to the long axis of the helix.
  geo.rotateX(-PI/2)
  geo.translate(0,-.048,0)
  return geo
}

export function create(){
  const root=new T.Group(),targets={}
  const ordering=['backbone',...Object.keys(colors),'bonds']
  for(const id of ordering){
    const t=targets[id]=new T.Group()
    t.name=id
    root.add(t)
  }
  const six=ring(6,.313,PI/6),five=ring(5,.262,PI/5)
  const gem=new T.SphereGeometry(.205,14,10),pearl=new T.SphereGeometry(.135,10,8)
  const rows=[]
  const strand=targets.backbone
  const n=8
  for(const sign of [-1,1]){
    const rail=[]
    for(let j=0;j<=n*10;j++)rail.push(path(j/5-n,sign))
    const curve=new T.CatmullRomCurve3(rail)
    mesh(strand,new T.TubeGeometry(curve,152,.108,10,false),sign>0?0x38c6ed:0x4480ed,v())
    for(let j=-n;j<=n;j++){
      mesh(strand,gem,sign>0?0x6be1ff:0x729cff,path(j,sign))
      if(j<n)mesh(strand,pearl,0xd6f7ff,path(j+.5,sign))
    }
  }
  for(let i=-n;i<=n;i++){
    const set=i===5?0:i===-5||i===0?1:Number(Math.abs(i*7+3)%5<3)
    const flip=i>0?1:-1
    const pair=pairs[set]
    const add=(owner)=>{
      const u=new T.Group()
      u.position.y=i*rise
      u.rotation.y=i*twist
      targets[owner].add(u)
      rows.push([i,u])
      return u
    }
    for(let side=0;side<2;side++){
      const name=pair[side], group=add(name), color=colors[name]
      const sx=side===0?flip:-flip
      group.rotation.y+=sx===-1?PI:0
      const shift=side===0?.185:-.185
      const x=shift+.52
      mesh(group,six,color,v(x,0,0))
      if(side===0)mesh(group,five,color,v(x+.49,0,0))
      link(group,v(side===0?x+.67:x+.225,0,0),v(radius,0,0),.080,color)
    }
    const lines=add('bonds'), bonds=set+2
    for(let k=0;k<bonds;k++){
      const w=(k-(bonds-1)/2)*.135
      const x=.185*flip
      link(lines,v(x-.233,0,w),v(x+.233,0,w),.030,0xffe5aa)
    }
  }
  // In a close-up, keep the sugar and adjoining phosphates on each side.
  const detail=new T.Group()
  strand.add(detail)
  for(const sign of [-1,1]){
    const endColor=sign>0?0x38c6ed:0x4480ed
    const points=Array.from({length:11},(_,i)=>path(i/10-.5,sign))
    mesh(detail,new T.TubeGeometry(new T.CatmullRomCurve3(points),16,.108,12,false),endColor,v())
    mesh(detail,gem,sign>0?0x6be1ff:0x729cff,path(0,sign))
    for(const n of [-.5,.5])mesh(detail,pearl,0xd6f7ff,path(n,sign))
  }
  const mark={adenine:[5,.95],thymine:[5,-.55],guanine:[-5,-.95],cytosine:[-5,.55],backbone:[2,radius],bonds:[0,-.185]}
  for(const [name,[i,x]] of Object.entries(mark)){
    const a=path(i,x/radius)
    targets[name].userData={anchor:a.toArray(),labelOffset:[a.x>=0?90:-90,i>0?-15:15]}
  }
  function update(t=0,id=''){
    const selected=id && id!=='backbone'
    root.rotation.z=selected?-.06:-.31
    root.rotation.y=(selected?.12:.45)*sin(.36*t)
    for(const [i,u] of rows)u.visible=!selected||i===mark[id][0]
    for(const child of strand.children)child.visible=!selected
    detail.visible=!!selected
    if(selected){
      const i=mark[id][0]
      detail.position.y=i*rise
      detail.rotation.y=i*twist
    }
  }
  function view(id,aspect=1){
    if(id && id!=='backbone'){
      const i=mark[id][0]
      return {center:[.06*i*rise,i*rise,0],span:4.64/Math.min(1.6,Math.max(1,aspect)),pitch:.85,yaw:i*twist}
    }
    const span=Math.max(6.65,10.0*Math.min(1,aspect))
    return {center:[0,0,0],span,yaw:.045,pitch:.31}
  }
  update()
  return {root,targets,update,view}
}
