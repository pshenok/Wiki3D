import {scene} from '../lib/organics.js'
import * as T from '../lib/three.module.min.js'

// Revolve a radial profile around +X, leaving a wedge open to the viewer.
// The motor and frame are fixed. The coil, former and diaphragm translate
// as one piece. Flexible profiles interpolate to stationary attachment rims.
const {PI,sin,cos}=Math
const tau=2*PI,lo=2.70,hi=tau+.21
const V=(x,r,a=0)=>new T.Vector3(x,r*cos(a),r*sin(a))
const metal=(color,m=.42,r=.38)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r,side:T.DoubleSide})
const graphite=metal(0x414f64),steel=metal(0xb3c3d7,.68),rim=metal(0xe3edf4,.48)
const ink=metal(0x141c2a,.19),rubber=metal(0x243040,.11,.72)
const gold=metal(0xf6a322,.21),copper=metal(0xf77627,.51,.28),blue=metal(0x3371c0,.24)
const flat=color=>new T.MeshBasicMaterial({color})
function add(g,geo,m,p){
  const o=new T.Mesh(geo,m)
  if(p)o.position.copy(p)
  g.add(o)
  return o
}
function revolve(g,profile,m,start=lo,end=hi,steps=46){
  const pts=[],idx=[],n=profile.length
  for(let i=0;i<=steps;i++){
    const a=start+(end-start)*i/steps
    for(const [x,r] of profile)pts.push(x,r*cos(a),r*sin(a))
    if(i>0)for(let j=i*n;j<i*n+n-1;j++)idx.push(j-n,j,j+1,j+1,j+1-n,j-n)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return add(g,geo,m)
}
function box(g,x,y,r,s,m,start=lo,end=hi,steps=46){
  const profile=[[x,r],[y,r],[y,s],[x,s],[x,r]]
  // Closed rings show only front faces in the software renderer.
  // Wind the outer wall outward and the bore toward the axis.
  if(end-start>=tau-.001)profile.reverse()
  for(let j=0;j<4;j++)revolve(g,profile.slice(j,j+2),m,start,end,steps)
  if(end-start>=tau-.001)return
  for(const a of [start,end]){
    const geo=new T.PlaneGeometry(y-x,s-r)
    const endCap=add(g,geo,m,V((x+y)/2,(s+r)/2,a))
    endCap.rotation.x=a
  }
}
function hoop(g,x,r,d,m,start=lo,end=hi){
  const p=[]
  for(let i=0;i<=8;i++)p.push([x+d*cos(tau*i/8),r+d*sin(tau*i/8)])
  if(end-start>=tau-.001)p.reverse()
  revolve(g,p,m,start,end)
}
function flexible(g,profile,normal,detail){
  const mesh=revolve(g,profile,normal)
  const geo=mesh.geometry
  let last
  return (x,highlight)=>{
    // Changing articles while paused only changes the teaching colors.
    mesh.material=highlight?detail:normal
    if(x===last)return
    last=x
    const p=geo.attributes.position
    for(let i=0;i<p.count;i++){
      const [base,,weight]=profile[i%profile.length]
      p.setX(i,base+x*weight)
    }
    p.needsUpdate=true
    geo.computeVertexNormals()
  }
}
function basket(g){
  box(g,-2.21,-1.92,1.27,1.54,graphite)
  box(g,-2,-1.92,1.29,1.55,steel)
  box(g,.07,.38,2.68,2.99,graphite)
  box(g,.31,.39,2.78,3.01,rim)
  box(g,.38,.42,2.76,2.91,ink)
  box(g,.17,.2,2.97,3.01,blue)
  for(let i=0;i<6;i++){
    const a=lo+.22+i*(hi-lo-.44)/5
    const rib=[[-1.99,1.38],[-1.89,1.42],[-1.53,1.90],[-.36,2.63],[.15,2.75],[.15,2.89],[-.45,2.79],[-1.71,2.03],[-2.07,1.51],[-1.99,1.38]]
    revolve(g,rib,graphite,a-.12,a+.12,5)
    for(const angle of [a-.12,a+.12]){
      const edges=new T.Shape(rib.map(([x,y])=>new T.Vector2(x,y)))
      add(g,new T.ShapeGeometry(edges),steel).rotation.x=angle
    }
    for(const [x,r,h,m] of [[.43,.107,.064,steel],[.47,.058,.021,ink]]){
      const bolt=add(g,new T.CylinderGeometry(r,r,h,6),m,V(x,2.873,a))
      bolt.rotation.z=PI/2
    }
  }
}
function motor(g){
  box(g,-3.72,-3.45,.16,1.35,steel)
  box(g,-3.45,-2.19,.16,.443,steel)
  box(g,-3.45,-2.64,.88,1.38,blue)
  box(g,-3.39,-3.34,1.38,1.394,rim)
  box(g,-2.76,-2.71,1.38,1.394,rim)
  box(g,-2.64,-2.21,.67,1.35,steel)
  box(g,-2.58,-2.27,1.35,1.38,graphite)
  hoop(g,-2.186,.38,.021,graphite)
}
function diaphragm(g){
  const surface=[]
  for(let i=0;i<=32;i++){
    const u=i/32
    surface.push([-1.57+1.85*u-.17*sin(u*PI),.536+1.75*u])
  }
  revolve(g,surface,gold)
  for(const [x,r] of surface.slice(2,9))hoop(g,x,r,.017,copper)
  hoop(g,.28,2.286,.043,ink)
  hoop(g,-1.57,.54,.058,ink)
  const cap=[]
  for(let i=0;i<=18;i++){
    const a=PI*i/36
    cap.push([-1.483+.474*cos(a),.694*sin(a)])
  }
  revolve(g,cap,graphite)
  hoop(g,-1.46,.694,.027,steel)
}
const amplitude=.16,rate=2.92,wavelength=2.13,airCenter=3.27
function airColumn(g){
  // The blue dots in one column always move together. Share a single
  // mesh for each column shape, leaving the gold parcel separate.
  const {batch,group}=scene()
  function dots(skipCenter){
    const row=group(),material=flat(0x57d4ff)
    for(let j=-5;j<=5;j++){
      if(skipCenter&&j===0)continue
      add(row,new T.SphereGeometry(.035,10,5),material,V(0,j*.318))
    }
    batch(row)
    return row.children[0].geometry
  }
  const full=dots(false),split=dots(true)
  const bodies=[]
  // A slice through a longitudinal plane wave. Each row stays at a fixed
  // height. Dots oscillate locally, while dense bands move toward +X.
  for(let i=-10;i<=10;i++){
    const x=airCenter+wavelength*i/10,m=flat(0x57d4ff)
    const column=new T.Group()
    g.add(column)
    column.name='airColumn'
    add(column,i===0?split:full,m)
    if(i===0)add(column,new T.IcosahedronGeometry(.074,1),flat(0xffc95d)).name='parcel'
    bodies.push({x,m,column})
  }
  return phase=>{
    for(const {x,m,column} of bodies){
      const arg=phase-(x-.3)*tau/wavelength
      column.position.x=x+amplitude*sin(arg)
      if(x===airCenter)g.userData.anchor[0]=column.position.x
      m.color.setRGB(.108+.075*cos(arg),.61+.31*cos(arg),.86+.14*cos(arg))
    }
  }
}
export function create(){
  const root=new T.Group(),targets={}
  function group(id,p){
    const g=targets[id]=new T.Group()
    g.userData.anchor=p.toArray()
    root.add(g)
    return g
  }
  const magnet=group('magnet',V(-3.04,1.15,.21))
  const coil=group('coil',V(-2.55,.57,1.43))
  const cone=group('cone',V(-.46,1.75,.06))
  const suspension=group('suspension',V(.54,2.48,2.73))
  const air=group('air',V(airCenter,0))
  const frame=new T.Group()
  frame.name='frame'
  root.add(frame)
  basket(frame)
  motor(magnet)
  box(coil,-3.09,-1.57,.493,.536,rim,0,tau)
  for(let i=0;i<17;i++)hoop(coil,-3.04+.053*i,.566,.0257,copper,0,tau)
  for(const x of [-2.135,-1.63])hoop(coil,x,.536,.018,ink,0,tau)
  diaphragm(cone)
  // Combine rigid pieces per material, keeping moving and fixed parts separate.
  const {batch}=scene()
  for(const part of [frame,magnet,coil,cone])batch(part)
  const rings=[],fabric=[]
  for(let j=0;j<=42;j++){
    const u=j/42
    rings.push([.28+.24*sin(PI*u)+.1*u,2.286+.446*u,1-u])
    fabric.push([-1.86+.056*sin(8*PI*u),.535+.885*u,1-u])
  }
  const surround=flexible(suspension,rings,rubber,metal(0x24bab3,.12,.6))
  const spider=flexible(suspension,fabric,metal(0xc88547,.13,.76),metal(0xaf7df2,.13,.76))
  const wave=airColumn(air)
  // Mark the full excursion in the gap between two rows.
  const guide=flat(0xffc95d)
  const span=add(air,new T.BoxGeometry(2*amplitude,.021,.018),guide,V(airCenter,-.162))
  span.name='travel'
  for(const side of [-1,1])add(span,new T.BoxGeometry(.021,.079,.018),guide,V(side*amplitude,0))
  let lastWave
  function update(t=0,id=''){
    const phase=t*rate,d=amplitude*sin(phase)
    cone.position.x=coil.position.x=d
    air.visible=!id||id==='air'
    span.visible=id==='air'
    frame.visible=id!=='coil'&&id!=='magnet'
    suspension.visible=cone.visible=frame.visible
    magnet.visible=coil.visible=id!=='air'
    // Camera gestures and the motor cutaway need no new suspension normals.
    if(suspension.visible){
      const highlight=id==='suspension'
      surround(d,highlight)
      spider(d,highlight)
    }
    if(air.visible&&phase!==lastWave){
      wave(phase)
      lastWave=phase
    }
  }
  function view(id,aspect=1){
    const poses={
      coil:[-2.55,0,3.56,.31,.17],magnet:[-2.64,0,4.12,.62,.29],
      suspension:[-1.21,0,7.12,.20,.075],cone:[-.58,0,7.26,.42,.17],
      air:[airCenter+.14,0,6.02,0,0]
    }
    const [x,y,w,yaw,pitch]=poses[id]||[.84,0,10.49,.56,.18]
    return {center:[x,y,0],span:w/Math.min(id==='air'?1.36:id?1:1.42,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets,update,view,interval:tau/(8*rate)}
}
