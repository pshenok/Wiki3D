import * as T from '../lib/three.module.min.js'
import {articles} from '../locale.js'
const {sin,cos,PI,max,min,exp}=Math,tau=2*PI
const V=(...p)=>new T.Vector3(...p)
const matte=color=>new T.MeshStandardMaterial({color,roughness:.93,side:T.DoubleSide,flatShading:true})
const flat=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1})
function add(g,geo,m,x=0,y=0,z=0){
  const o=new T.Mesh(geo,m)
  o.position.set(x,y,z)
  g.add(o)
  return o
}
const channel=x=>.71+.28*sin(2*x)
const ground=(x,z)=>{
  const hills=1.46*exp(-2*((x-2.01)**2+(z+1.29)**2))+1.09*exp(-3*((x-3.01)**2+(z+.76)**2))
  const h=.24*(x+1.1)+.082*cos(4*z)+hills*(.96+.12*cos(7*z+6*x))
  const floor=.184*(x+1.13)+.015
  const u=min(1,Math.abs(z-channel(x))/.48)
  return floor*(1-u)+h*u
}
function island(g){
  const buckets=[0xf9d483,0x7eb556,0x4c9555,0x688679,0xe5f4fa,0x9c7354].map(color=>({color,p:[]}))
  const land=(a,b,c,d,j)=>buckets[j].p.push(...a,...b,...c,...c,...d,...a)
  const point=(i,j)=>{
    const x=i*.094-1.3,z=j*.14-2.1
    return [x,ground(x,z),z]
  }
  for(let i=0;i<50;i++)for(let j=0;j<30;j++){
    const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1),h=a[1]
    land(a,b,c,d,h<.111?0:h<.57?1:h<1.09?2:h<1.78?3:4)
    for(const [edge,p,q] of [[!j,a,b],[i===49,b,c],[j===29,c,d],[!i,d,a]]){
      if(edge)land(p,q,[q[0],-.57,q[2]],[p[0],-.57,p[2]],5)
    }
  }
  for(const {color,p} of buckets){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geo.computeVertexNormals()
    add(g,geo,matte(color))
  }
  const trunk=matte(0x8b5336),needle=matte(0x19755a)
  for(let i=0;i<63;i++){
    const x=-.69+3.99*(.5+.49*sin(i*3.63)),z=1.87*cos(i*1.353)
    const y=ground(x,z),r=.11+.054*sin(i*1.7)
    if(y<.134||y>1.1||Math.abs(z-channel(x))<.37)continue
    add(g,new T.CylinderGeometry(.031,.036,.246,6),trunk,x,y+.054,z)
    for(const k of [1,.73])add(g,new T.ConeGeometry(r*k,r*2.53,7),needle,x,y+r*(1+(1-k)*4),z)
  }
}
export const stopSeconds=5
const stopAt=t=>Math.floor(t/stopSeconds)%4
function parcelControls(article,id,seek){
  if(id!=='parcel')return
  const copy=articles.watercycle.parcel.guide
  const panel=document.createElement('section')
  panel.className='parcel-stops'
  panel.innerHTML='<div aria-live="polite"><strong></strong><p></p></div><div role="group"><button></button><button></button></div>'
  const [status,controls]=panel.children,[title,note]=status.children,[back,next]=controls.children
  controls.setAttribute('aria-label',copy.group)
  back.textContent=copy.back
  let stop=0
  back.onclick=()=>seek(true,((stop+3)%4)*stopSeconds)
  next.onclick=()=>seek(true,((stop+1)%4)*stopSeconds)
  article.querySelector('.latin').after(panel)
  // Always enter at the sea, even if the overview has been running for a while.
  seek(true,0)
  let lastStop=-1
  return (time,shown,playing)=>{
    panel.hidden=shown!=='parcel'
    if(panel.hidden)return
    const live=playing?'off':'polite'
    if(status.getAttribute('aria-live')!==live)status.setAttribute('aria-live',live)
    stop=stopAt(time)
    if(stop===lastStop)return
    lastStop=stop
    title.textContent=copy.stops[stop][0]
    note.textContent=copy.stops[stop][1]
    next.textContent=stop===3?copy.return:copy.next
  }
}
export function create(){
  const root=new T.Group(),targets={}
  function part(key,p){
    const g=targets[key]=new T.Group()
    g.userData.anchor=p
    root.add(g)
    return g
  }
  const sea=part('evaporation',[-2.3,1.07,.7]),cloud=part('condensation',[.12,3.38,.22])
  const rain=part('precipitation',[2.36,2.38,.47]),stream=part('runoff',[.67,.42,.988])
  const parcel=part('parcel',[-2.33,.2,1.21])
  island(root)
  add(root,new T.BoxGeometry(6.8,.225,4.2),matte(0x583f37),0,-.674)
  add(sea,new T.BoxGeometry(2.59,.571,4.19),matte(0x199ed7),-2.103,-.285)
  const sun=add(sea,new T.SphereGeometry(.46,30,19),flat(0xffda57),-2.496,3,-1.12)
  for(let i=0;i<13;i++){
    const a=i*tau/13
    add(sun,new T.CylinderGeometry(.022,.047,.24,7),flat(0xffb225),.691*cos(a),.691*sin(a),0).rotation.z=a-PI/2
  }
  const flecks=[]
  for(let i=0;i<32;i++){
    const x=-2.19+sin(i*2.423),z=1.97*cos(i*1.421)
    flecks.push(add(sea,new T.SphereGeometry(.084,9,6),flat(0x8ef7ff),x,.019,z))
  }
  const markers=[]
  for(let j=0;j<5;j++){
    const x=-2.93+.34*j,z=.86+.648*sin(3.84*j)
    const path=new T.CatmullRomCurve3([V(x,.05,z),V(x-.13,.86,z),V(x+.25,1.66,z),V(x+.98,2.6,z*.61),V(-.2+.29*j,3.22,.3)])
    add(sea,new T.TubeGeometry(path,28,.013,5),flat(0x8aedff,.48))
    for(let k=0;k<4;k++)markers.push([add(sea,new T.SphereGeometry(.049,9,6),flat(0x90ffff)),path,k*.25+j*.11,.22])
  }
  for(let j=0;j<28;j++){
    const t=j/27
    const puff=add(cloud,new T.IcosahedronGeometry(.345+.111*sin(j*1.8),2),matte(j%2?0xdbecff:0xf1faff),-.85+t*3.91,3.34+.174*sin(j*1.51),.38*cos(j*1.638))
    puff.scale.set(1.34,1.04,1.21)
  }
  const drops=[]
  for(let i=1;i<=98;i++){
    const x=.87+2.18*(.5+.495*cos(i*2.342)),z=.69*sin(i*1.156)
    drops.push([add(rain,new T.CylinderGeometry(.008,.024,.159,5),flat(0x56bafa),x,0,z),ground(x,z),i*.367])
  }
  const path=new T.CatmullRomCurve3(Array.from({length:61},(_,i)=>{
    const x=3.3-i*.08
    return V(x,max(.015,.184*(x+1.13)+.065),channel(x))
  }))
  add(stream,new T.TubeGeometry(path,76,.111,9),matte(0x178edb))
  for(let j=0;j<13;j++)markers.push([add(stream,new T.SphereGeometry(.056,10,6),flat(0x9af7ff)),path,j/13,.186])
  // Trace a single parcel over the very same stream curve as the blue water.
  // The marker sits just above each surface so it also reads in the CPU renderer.
  const marker=new T.Group()
  marker.name='guided water parcel'
  parcel.add(marker)
  add(marker,new T.OctahedronGeometry(.165),flat(0xffb526))
  add(marker,new T.TorusGeometry(.204,.025,7,23),flat(0x552e04))
  const seaStart=V(-2.33,.19,1.21),cloudStop=V(.12,3.58,.98)
  const rainX=2.02,rainZ=.07,rainTop=V(rainX,2.43,rainZ)
  const rainFoot=V(rainX,ground(rainX,rainZ)+.17,rainZ)
  const rise=new T.QuadraticBezierCurve3(seaStart,V(-2.31,2.21,1.12),cloudStop)
  // Pass along the near edge of the cloud. A chord through its core
  // hides the child's marker behind an opaque cloud for much of this stop.
  const drift=new T.CubicBezierCurve3(cloudStop,V(1.06,3.51,1.61),V(2.19,2.2,1.37),rainTop)
  const join=(3.3-rainX)/4.8,joinPoint=path.getPoint(join),mouth=path.getPoint(1)
  function trace(time){
    const stop=stopAt(time)
    // Briefly dwell at each stop; stepping lands on that same pose.
    const u=max(0,(time/stopSeconds%1-.12)/.88)
    const p=marker.position
    if(stop===0)rise.getPoint(u,p)
    else if(stop===1)drift.getPoint(u,p)
    else if(stop===2&&u<.66)p.lerpVectors(rainTop,rainFoot,u/.66)
    else if(stop===2){
      const f=(u-.66)/.34,z=rainZ+(joinPoint.z-rainZ)*f
      const offset=joinPoint.y-ground(rainX,joinPoint.z)
      p.set(rainX,ground(rainX,z)+.17+offset*f,z)
    }else if(u<.88){
      path.getPoint(join+(1-join)*u/.88,p)
      p.y+=.17
    }else{
      const f=(u-.88)/.12
      p.copy(mouth);p.y+=.17;p.lerp(seaStart,f)
    }
  }
  function update(t=0,id=''){
    marker.visible=id==='parcel'
    if(marker.visible)trace(t)
    cloud.position.x=.138*sin(.74*t)
    sun.rotation.z=t*.087
    flecks.forEach((o,i)=>o.scale.set(1.87+sin(t+i),.12,.289))
    for(const [o,y,u] of drops)o.position.y=3.17-((u+t*.73)%1)*(3.09-y)
    for(const [o,curve,u,speed] of markers){
      curve.getPoint((u+t*speed)%1,o.position)
      if(o.parent===stream)o.position.y+=.103
    }
  }
  function view(id,aspect=1){
    const [x,y,z,w,pitch]=({parcel:[0,1.58,0,7.85,.32],evaporation:[-1.96,1.36,.36,5.16,.24],condensation:[1.02,3.23,.19,5.77,.22],precipitation:[1.98,2.19,.26,3.86,.27],runoff:[.68,.35,.6,6.32,.83]})[id]||[0,1.34,0,8.96,.36]
    return {center:[x,y,z],span:w/min(id?1.18:1.34,max(1,aspect)),yaw:id==='runoff'?.27:-.32,pitch}
  }
  update()
  return {root,targets,update,view,articleDiagram:parcelControls}
}
