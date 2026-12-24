import * as T from '../lib/three.module.min.js'

const {PI,sin,cos,abs,min,max,exp,sqrt}=Math
const tau=PI*2
const matte=(color,extra)=>new T.MeshStandardMaterial({color,roughness:.86,...extra})
function add(parent,g,m){
  const obj=new T.Mesh(g,m)
  parent.add(obj)
  return obj
}
function tint(geo,sample){
  const pos=geo.getAttribute('position'),shades=[]
  for(let i=0;i<pos.count;i++){
    const value=sample(pos.getX(i),pos.getY(i),pos.getZ(i),pos,i)
    shades.push(value,value,value)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(shades,3))
  return geo
}

// Continuous latitudes with narrow bands and small, longitude-dependent eddies.
function clouds(group,base,regions,scale){
  const paint=[0x9e987c,0xcbb28a,0xf3d19a,0xf8e0ad,0xc89d6e,0x96958b,0xf8b75c,0xd48535]
  let prev=0
  for(const [lat,idx] of regions){
    const segment=new T.SphereGeometry(base,64,max(3,Math.ceil((lat-prev)*73)),0,tau,prev*PI,(lat-prev)*PI)
    tint(segment,(x,y,z,p,i)=>{
      const v=y/base, a=Math.atan2(x,z)
      const u=v+.003*sin(3*a+17*v)+.004*cos(7*a-9*v)
      const shade=.87+.06*cos(u*86)+.065*cos(u*159)+.055*sin(u*44-1)+.032*cos(8*a-u*22)
      return base===1? .87-.125*v+.036*sin(14*u)+.014*sin(71*u) : shade
    })
    const band=add(group,segment,matte(paint[idx],{vertexColors:true}))
    band.scale.y=scale
    prev=lat
  }
}
function ringSystem(parent){
  const dark=new T.Color(0x9d9084),light=new T.Color(0xe6d5af)
  function strip(a,b,levels,alpha,warmth){
    const geo=new T.RingGeometry(a,b,120,levels)
    tint(geo,(x,y)=>{
      const r=Math.hypot(x,y)
      const grain=.81+.071*cos(28*r)+.056*sin(119*r)+.084*cos(57*r)+.029*sin(132*r)
      const shade=max(0,min(1,(x*.53+y*.85-1.55)*14))
      return grain*(1-.83*shade*max(0,min(1,3.6-abs(.85*x-.53*y)*2.65)))
    })
    const color=dark.clone().lerp(light,warmth)
    const ring=add(parent,geo,matte(color,{side:T.DoubleSide,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1,vertexColors:true}))
    ring.rotation.x=-PI/2
  }
  strip(1.89,2.03,4,.21,.1)
  strip(2.045,2.13,3,.47,.5)
  strip(2.145,2.35,8,.60,.25)
  strip(2.36,2.58,8,1,.76)
  strip(2.585,2.865,10,1,1)
  strip(2.875,2.99,4,.91,.85)
  strip(3.012,3.072,3,.12,.15)
  strip(3.10,3.36,9,.87,.50)
  strip(3.38,3.46,3,.74,.44)
  strip(3.537,3.549,1,.75,.64)
}

// A radially displaced crater has a raised rim and a broad central peak.
function mimas(group){
  let seed=847
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const craters=[]
  for(let i=0;i<86;++i){
    const u=random()*2-1,r=sqrt(1-u*u),a=tau*random()
    const z=r*sin(a)
    if(z<.89)craters.push([r*cos(a),u,z,.062+random()*.092])
  }
  craters.push([0,0,1,.333])
  const geo=tint(new T.SphereGeometry(1,100,64),(x,y,z,p,i)=>{
    let f=1,shade=.95+.04*sin(x*142+y*57)*sin(z*87+x*22)
    for(const [a,b,c,size] of craters){
      const u=1-(a*x+b*y+c*z)
      if(u>size*size)continue
      const d=sqrt(max(0,u)*2)/size
      f+=size*(.115*exp(-(((d-1)*8)**2))-.29*max(0,1-d*d)+.197*exp(-((d*6)**2)))
      shade*=1-.42*max(0,1-d*d)
    }
    p.setXYZ(i,x*f,y*f,z*f)
    return shade
  })
  geo.computeVertexNormals()
  add(group,geo,matte(0xb9bdc3,{vertexColors:true}))
}

function enceladus(group){
  const geo=tint(new T.SphereGeometry(1,76,52),(x,y,z,p,i)=>{
    const a=sin(x*15+sin(z*6)),b=cos(y*20+sin(x*4))
    const crack=Math.pow(abs(sin(x*7+y*5+a*.24+b*.17)),34)
    const d=1-.009*crack+.004*a*b
    p.setXYZ(i,x*d,y*d,z*d)
    return .94-.29*crack+.06*b*a
  })
  geo.computeVertexNormals()
  add(group,geo,matte(0xcbedff,{vertexColors:true}))
  const mist=matte(0x9ae6ff,{transparent:true,opacity:.62,depthWrite:false,emissive:0x79cbff,emissiveIntensity:.42})
  const jets=[]
  const crystal=new T.IcosahedronGeometry(.011)
  for(let i=0;i<129;i++){
    const jet=add(group,crystal,mist)
    jets.push(jet)
  }
  return jets
}
export function create(){
  const root=new T.Group(),targets={}
  function part(id,anchor=[0,0,0]){
    const group=new T.Group()
    group.name=id
    targets[id]=group
    group.userData.anchor=anchor
    root.add(group)
    return group
  }
  const planet=part('saturn',[0,1.05,.91]),rings=part('rings',[2.45,0,1.23])
  clouds(planet,1.53,[[.155,5],[.21,0],[.26,1],[.274,2],[.287,1],[.31,0],[.34,1],[.35,4],[.375,2],[.404,1],[.412,4],[.47,3],[.482,2],[.525,3],[.56,2],[.595,4],[.605,1],[.636,3],[.708,1],[.754,4],[.85,1],[1,5]],.91)
  ringSystem(rings)
  const titan=part('titan'),ice=part('enceladus'),rock=part('mimas')
  clouds(titan,1,[[1,6]],1)
  const jets=enceladus(ice)
  mimas(rock)
  // Apparent radii, orbit radii, initial phase and playback speed.
  const moons=[[titan,.56,5.22,3.63,.031],[ice,.31,4.67,5.51,.105],[rock,.253,4.02,1.8,.156]]
  root.rotation.z=.24
  function update(t=0,id=''){
    planet.rotation.y=t*.125
    planet.visible=rings.visible=!id||id==='saturn'||id==='rings'
    for(const [moon,r,dist,angle,speed] of moons){
      const a=angle-t*speed
      moon.visible=!id||id===moon.name
      moon.position.set(dist*cos(a),0,dist*sin(a))
      moon.scale.setScalar(r)
      moon.rotation.y=.14*sin(.28*t)
    }
    jets.forEach((jet,i)=>{
      const u=(i*.618034+t*(.49+.10*cos(i)))%1
      const a=i*2.4,r=(.155+.16*u)*(.64+.35*sin(i))
      jet.position.set(r*cos(a),-.98-u*(.50+.19*sin(i*1.45)),r*sin(a))
      jet.scale.set(1-u*.76,3.4-2.2*u,1-u*.76)
    })
  }
  function view(id,aspect=1){
    const entry=moons.find(([m])=>m.name===id)
    if(entry){
      const [moon,r]=entry
      const c=moon.position.clone().applyQuaternion(root.quaternion)
      if(id==='enceladus')c.y-=.16*r
      return {center:c.toArray(),span:r*(id==='enceladus'?3.56:2.94),yaw:.15,pitch:id==='enceladus'?-.22:.14}
    }
    const pitch=id==='rings'?.67:id==='saturn'? .29 : .56
    const span=id==='saturn'?5.55:id==='rings'?8.25:12.1
    return {center:[0,0,0],span:span/min(id==='saturn'?1.10:1.53,max(1,aspect)),yaw:-.06,pitch}
  }
  update()
  return {root,targets,view,update}
}
