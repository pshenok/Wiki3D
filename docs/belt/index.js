import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,trim,annulus,circle,steel,light,dark,charcoal,brass,copper,teal,tau} from '../gears/parts.js'
const black=paint(0x202336,.16,.67),navy=paint(0x2c3459,.51,.37)
const bronze=paint(0xc9764c,.52,.29),purple=paint(0x674f9c,.47,.29),rim=paint(0xf4ad78,.53,.25)
const r=.835,R=2.0875,D=5.211,X=-3.078
const A=Math.PI/2+Math.asin((R-r)/D),tangent=D*Math.sin(A)
const L=2*tangent+2*A*R+(tau-2*A)*r
function position(s){
  const sin=Math.sin(A),cos=Math.cos(A)
  if(s<tangent)return [X+r*cos+s*sin,r*sin-s*cos,A]
  s-=tangent
  if(s<2*R*A){
    const a=A-s/R
    return [X+D+R*Math.cos(a),R*Math.sin(a),a]
  }
  s-=2*R*A
  if(s<tangent)return [X+D+R*cos-s*sin,-R*sin-s*cos,-A]
  const a=-A-(s-tangent)/r
  return [X+r*Math.cos(a),r*Math.sin(a),a]
}

function loop(g){
  const points=[],faces=[]
  // Four independent surfaces leave crisp, square edges on the flat belt.
  for(const [u,v,w,d] of [[0,-.305,.102,-.305],[.102,-.305,.102,.305],[.102,.305,0,.305],[0,.305,0,-.305]]){
    for(let i=0;i<=188;i++){
      const [x,y,a]=position(L*i/188),p=points.length/3
      points.push(x+u*Math.cos(a),y+u*Math.sin(a),v,x+w*Math.cos(a),y+w*Math.sin(a),d)
      if(i>0)faces.push(p-2,p-1,p,p,p-1,p+1)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  mesh(g,black,geo)
  const marks=[]
  for(let i=0;i<49;i++){
    const mark=group(g)
    box(mark,i===0?brass:navy,i===0?.096:.023,.107,.629,0,.051,0)
    marks.push(mark)
  }
  return travel=>{
    marks.forEach((m,i)=>{
      const [x,y,a]=position((travel+i*L/marks.length)%L)
      m.position.set(x,y,0)
      m.rotation.z=a-Math.PI/2
    })
  }
}

function wheel(g,radius,m,count){
  const wheel=group(g)
  annulus(wheel,m,.782*radius,radius-.014,.65)
  for(const s of [-1,1]){
    trim(wheel,light,.94*radius,.023,0,0,.324*s)
    trim(wheel,rim,.81*radius,.024,0,0,.324*s)
  }
  circle(count,radius*.586,(x,y,a,i)=>{
    const hub=group(wheel)
    hub.rotation.z=a
    box(hub,m,radius*.647,.156,.392,radius*.527,0,0)
    box(hub,steel,radius*.391,.047,.419,radius*.582,0,0)
    cyl(hub,i===0?brass:navy,radius*.047,.684,radius*.87,0,0,14)
    cyl(hub,i===0?light:steel,radius*.023,.701,radius*.87,0,0,8)
  },.622)
  cyl(wheel,m,.266+.117*radius,.784)
  cyl(wheel,navy,.169+.105*radius,.888)
  cyl(wheel,steel,.202,2.053,0,0,-.491)
  cyl(wheel,dark,.14,.069,0,0,.56,6)
  cyl(wheel,light,.077,.076,0,0,.565,6)
  cyl(wheel,navy,.291,.289,0,0,-.989)
  for(const z of [-.884,-1.106])trim(wheel,m,.284,.029,0,0,z)
  return wheel
}

export function create(){
  const root=new T.Group()
  const driver=group(root,[0,0,.55],X)
  const driven=group(root,[0,0,.55],X+D)
  const [x,y]=position(tangent*.60)
  const belt=group(root,[x,y,.314])
  const one=wheel(driver,r,purple,5),two=wheel(driven,R,bronze,7),move=loop(belt)
  function update(t=0){
    const travel=1.948*t+1.285
    one.rotation.z=-travel/r
    two.rotation.z=-travel/R
    move(travel)
  }
  function view(id,aspect=1){
    if(id==='driver')return {center:[X,0,-.228],span:3.146,yaw:-.642,pitch:.221}
    if(id==='driven')return {center:[X+D,0,-.098],span:5.28,yaw:.428,pitch:.332}
    if(id==='belt')return {center:[-.92,1.377,0],span:4.222,yaw:.442,pitch:.622}
    return {center:[.155,0,-.19],span:Math.max(5.802,9.943/Math.max(1,aspect)),yaw:-.413,pitch:.47}
  }
  update()
  return {root,targets:{driver,belt,driven},update,view}
}
