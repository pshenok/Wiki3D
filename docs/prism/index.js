import * as T from '../lib/three.module.min.js'

// Snell's law in the equilateral cross section. A deliberately wide range
// of indices makes dispersion visible on a phone. Air has index 1 here.
const {PI,sin,cos,tan,asin,min,max}=Math
const V=(x,y,z=0)=>new T.Vector3(x,y,z)
const deg=PI/180,alpha=30*deg,incidence=22*deg
const apex=2.1,bottom=-1.62,half=(apex-bottom)*tan(alpha),depth=.83
const entry=V(-1.04,apex-1.04/tan(alpha))
const start=V(-5.02,entry.y-(5.02+entry.x)*tan(incidence))
function ray(n){
  const slope=tan(asin(sin(incidence+alpha)/n)-alpha)
  const x=(apex-entry.y+slope*entry.x)/(1/tan(alpha)+slope)
  const exit=V(x,apex-x/tan(alpha))
  const theta=alpha-asin(n*sin(alpha-Math.atan(slope)))
  return [exit,exit.clone().addScaledVector(V(cos(theta),sin(theta)),4.16)]
}
const basic=(color,alpha=1)=>new T.MeshBasicMaterial({color,opacity:alpha,transparent:alpha<1,depthWrite:alpha===1,side:T.DoubleSide})
function add(g,geo,material){
  const m=new T.Mesh(geo,material)
  g.add(m)
  return m
}
const up=V(0,1)
function line(g,a,b,r,m){
  const v=b.clone().sub(a)
  const obj=add(g,new T.CylinderGeometry(r,r,v.length(),10,1),m)
  obj.position.lerpVectors(a,b,.5)
  obj.quaternion.setFromUnitVectors(up,v.normalize())
  return obj
}
function sheet(g,points,m){
  const geo=new T.BufferGeometry().setFromPoints(points)
  geo.setIndex(points.length===3?[0,1,2]:[0,1,2,2,3,0])
  geo.computeVertexNormals()
  return add(g,geo,m)
}

function prism(g){
  const vertices=[V(-half,bottom),V(half,bottom),V(0,apex)]
  const [front,back]=[depth,-depth].map(z=>vertices.map(v=>v.clone().setZ(z)))
  for(const f of [front,back]){
    sheet(g,f,basic(0x4288d9,.14))
    for(let j=0;j<3;j++){
      const a=f[j],b=f[(j+1)%3]
      line(g,a,b,.051,basic(0x6bdfff,.19))
      line(g,a,b,.018,basic(f===front?0xbeffff:0x60a6eb))
      line(g,a.clone().multiplyScalar(.972),b.clone().multiplyScalar(.972),.008,basic(0xc9edff,.73))
      const v=a.clone().lerp(b,.26)
      line(g,a,v,.029,basic(0xf6ffff,.94))
    }
  }
  for(let i=0;i<3;i++){
    const j=(i+1)%3,a=front[i],b=front[j],c=back[j],d=back[i]
    line(g,a,d,.024,basic(0x94daff))
    sheet(g,[a,b,c,d],basic([0x669aff,0x588ad6,0x7fe3ff][i],[.26,.23,.39][i]))
    for(const [s,t,o] of [[.025,.056,.28],[.36,.39,.15],[.4,.51,.15],[.72,.75,.11],[.91,.97,.17]]){
      const q=(x,y,k)=>x.clone().lerp(y,k)
      sheet(g,[q(a,b,s),q(a,b,t),q(d,c,t*.9+.10),q(d,c,s*.9+.10)],basic(0xcaf9ff,o))
    }
  }
}
function glow(group,p,color,size){
  for(const [k,a] of [[1,.08],[.61,.18],[.26,1]]){
    const bulb=add(group,new T.IcosahedronGeometry(size*k,2),basic(color,a))
    bulb.position.copy(p)
  }
}
export function create(){
  const root=new T.Group(),targets={},pulses=[]
  function group(id,p){
    const g=targets[id]=new T.Group()
    g.userData.anchor=p.toArray()
    root.add(g)
    return g
  }
  const glass=group('glass',V(-.23,1.39,depth))
  prism(glass)
  const white=group('white',start.clone().lerp(entry,.38))
  const spectrum=group('spectrum',ray(1.59)[0].lerp(ray(1.59)[1],.76))
  line(white,start,entry,.043,basic(0xffffff))
  for(const [r,a] of [[.08,.31],[.135,.15],[.21,.054]])line(white,start,entry,r,basic(0x90dfff,a))
  glow(white,entry,0xf2ffff,.34)
  glow(white,start,0xfffeff,.16)
  // A ribbon fills the gaps between sample rays. Each pair of wavelength
  // paths meets at the first face and leaves independently at the second.
  const gradient=[0xff3640,0xff8534,0xffed54,0x45f584,0x19e5ff,0x4674ff,0xad5eff]
  const bands=30
  let previous
  for(let i=0;i<=bands;i++){
    const u=i/bands,q=u*(gradient.length-1),j=Math.min(gradient.length-2,Math.floor(q))
    const color=new T.Color(gradient[j]).lerp(new T.Color(gradient[j+1]),q-j)
    const [a,b]=ray(1.445+.273*u)
    if(previous)sheet(spectrum,[previous[0],a,b,previous[1]],basic(color,.78))
    previous=[a,b]
    if(i%2===0){
      line(spectrum,entry,a,.016,basic(color,.66))
      line(spectrum,a,b,.017,basic(color,.80))
      line(spectrum,a,b,.062,basic(color,.16))
    }
    if(i%5===0){
      glow(spectrum,a,color,.12)
      const pulse=add(spectrum,new T.SphereGeometry(.041,10,6),basic(color.clone().lerp(new T.Color(0xffffff),.41)))
      pulses.push({pulse,a,b})
    }
  }
  const source=add(white,new T.SphereGeometry(.076,16,10),basic(0xffffff))
  function update(t=0,id=''){
    const elapsed=(t/4+.81)%1
    source.visible=elapsed<.40
    source.position.lerpVectors(start,entry,min(1,elapsed/.40))
    for(const {pulse,a,b} of pulses){
      pulse.visible=elapsed>=.40
      if(elapsed<.62)pulse.position.lerpVectors(entry,a,max(0,(elapsed-.40)/.22))
      else pulse.position.lerpVectors(a,b,(elapsed-.62)/.38)
    }
    root.rotation.y=.085*sin(.32*t)
  }
  function view(id,aspect=1){
    const v={white:[-2.55,-.25,6.25],glass:[0,.12,5.3],spectrum:[2.72,-.82,5.93]}[id]
    const [x,y,span]=v||[0,-.15,10.95]
    return {center:[x,y,0],span:span/min(max(aspect,1),v?1.13:1.87),yaw:id==='glass'?-.46:-.255,pitch:id==='glass'?.28:.185}
  }
  update()
  return {root,targets,update,view,light:false}
}
